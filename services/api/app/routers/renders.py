from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models
from app.schemas import RenderCreate, RenderRead

router = APIRouter(prefix="/renders", tags=["renders"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


@router.post("", response_model=RenderRead)
def create_render(body: RenderCreate, db: Session = Depends(get_db)) -> models.RenderJob:
    p = db.get(models.Project, body.project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    if body.diagram_id:
        d = db.get(models.Diagram, body.diagram_id)
        if not d or d.project_id != body.project_id:
            raise HTTPException(status_code=404, detail="Diagrama não encontrado neste projeto")

    now = _utcnow()
    # MVP: registo síncrono de histórico (sem pipeline de render no servidor).
    job = models.RenderJob(
        project_id=body.project_id,
        diagram_id=body.diagram_id,
        status="ok",
        format=body.format,
        outputs=[{"kind": "stub", "message": "Histórico registado; render no CRP-009 (studio/renderer-node)."}],
        started_at=now,
        finished_at=now,
        error=None,
    )
    db.add(job)
    p.updated_at = now
    db.commit()
    db.refresh(job)
    return job


@router.get("/{job_id}", response_model=RenderRead)
def get_render(job_id: str, db: Session = Depends(get_db)) -> models.RenderJob:
    job = db.get(models.RenderJob, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="RenderJob não encontrado")
    return job
