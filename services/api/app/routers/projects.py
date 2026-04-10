import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.database import get_db
from app import models
from app.schemas import DiagramCreate, DiagramRead, ProjectCreate, ProjectDetail, ProjectSummary, ProjectUpdate

router = APIRouter(prefix="/projects", tags=["projects"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _new_diagram(project_id: str, body: DiagramCreate) -> models.Diagram:
    return models.Diagram(
        id=body.id or str(uuid.uuid4()),
        project_id=project_id,
        name=body.name,
        source=body.source,
        engine=body.engine,
        template_id=body.template_id,
        override_patch=body.override_patch or {},
        ast_hash=body.ast_hash,
        render_hash=body.render_hash,
    )


@router.get("", response_model=list[ProjectSummary])
def list_projects(db: Session = Depends(get_db)) -> list[models.Project]:
    stmt = select(models.Project).order_by(models.Project.updated_at.desc())
    return list(db.scalars(stmt).all())


@router.post("", response_model=ProjectDetail)
def create_project(body: ProjectCreate, db: Session = Depends(get_db)) -> models.Project:
    now = _utcnow()
    p = models.Project(name=body.name, description=body.description, created_at=now, updated_at=now)
    db.add(p)
    db.flush()
    for d in body.diagrams:
        db.add(_new_diagram(p.id, d))
    db.commit()
    db.refresh(p)
    return p


@router.get("/{project_id}", response_model=ProjectDetail)
def get_project(project_id: str, db: Session = Depends(get_db)) -> models.Project:
    p = db.get(models.Project, project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    return p


@router.put("/{project_id}", response_model=ProjectDetail)
def update_project(project_id: str, body: ProjectUpdate, db: Session = Depends(get_db)) -> models.Project:
    p = db.get(models.Project, project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    if body.name is not None:
        p.name = body.name
    if body.description is not None:
        p.description = body.description
    if body.diagrams is not None:
        db.execute(delete(models.Diagram).where(models.Diagram.project_id == project_id))
        for d in body.diagrams:
            db.add(_new_diagram(p.id, d))
    p.updated_at = _utcnow()
    db.commit()
    db.refresh(p)
    return p


@router.post("/{project_id}/diagrams", response_model=DiagramRead)
def upload_diagram(project_id: str, body: DiagramCreate, db: Session = Depends(get_db)) -> models.Diagram:
    """Upload lógico de um diagrama (cria ou actualiza pelo `id` do cliente)."""
    p = db.get(models.Project, project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    if body.id:
        existing = db.get(models.Diagram, body.id)
        if existing and existing.project_id != project_id:
            raise HTTPException(status_code=409, detail="Diagram id já existe noutro projeto")
        if existing:
            existing.name = body.name
            existing.source = body.source
            existing.engine = body.engine
            existing.template_id = body.template_id
            existing.override_patch = body.override_patch or {}
            existing.ast_hash = body.ast_hash
            existing.render_hash = body.render_hash
            p.updated_at = _utcnow()
            db.commit()
            db.refresh(existing)
            return existing
    d = _new_diagram(project_id, body)
    db.add(d)
    p.updated_at = _utcnow()
    db.commit()
    db.refresh(d)
    return d
