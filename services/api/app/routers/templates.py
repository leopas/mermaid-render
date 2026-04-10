from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app import models
from app.schemas import TemplateCreate, TemplateRead

router = APIRouter(prefix="/templates", tags=["templates"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


@router.get("", response_model=list[TemplateRead])
def list_templates(db: Session = Depends(get_db)) -> list[models.Template]:
    stmt = select(models.Template).order_by(models.Template.updated_at.desc())
    return list(db.scalars(stmt).all())


@router.post("", response_model=TemplateRead)
def create_template(body: TemplateCreate, db: Session = Depends(get_db)) -> models.Template:
    now = _utcnow()
    t = models.Template(
        name=body.name,
        scope=body.scope,
        payload=body.payload,
        version=body.version,
        created_at=now,
        updated_at=now,
    )
    db.add(t)
    db.commit()
    db.refresh(t)
    return t
