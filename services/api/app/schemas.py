from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.json_contracts import validate_override_patch, validate_template_payload


class DiagramBase(BaseModel):
    name: str = Field(..., max_length=512)
    source: str = ""
    engine: Literal["industrial-flowchart", "sequence-diagram"] = "industrial-flowchart"
    template_id: str | None = None
    override_patch: dict[str, Any] = Field(default_factory=dict)
    ast_hash: str | None = None
    render_hash: str | None = None

    @field_validator("override_patch", mode="before")
    @classmethod
    def _validate_override_patch(cls, v: object) -> object:
        if v is None:
            return {}
        validate_override_patch(v)
        return v


class DiagramCreate(DiagramBase):
    id: str | None = Field(None, max_length=36)


class DiagramRead(DiagramBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    project_id: str


class ProjectCreate(BaseModel):
    name: str = Field(..., max_length=512)
    description: str = Field("", max_length=8000)
    diagrams: list[DiagramCreate] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    name: str | None = Field(None, max_length=512)
    description: str | None = Field(None, max_length=8000)
    diagrams: list[DiagramCreate] | None = None


class ProjectSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str
    created_at: datetime
    updated_at: datetime


class ProjectDetail(ProjectSummary):
    diagrams: list[DiagramRead]


class TemplateCreate(BaseModel):
    name: str = Field(..., max_length=512)
    scope: Literal["flowchart"] = "flowchart"
    payload: dict[str, Any]
    version: int = 1

    @field_validator("payload")
    @classmethod
    def _validate_payload(cls, v: object) -> object:
        validate_template_payload(v)
        return v


class TemplateRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    scope: str
    payload: dict[str, Any]
    version: int
    created_at: datetime
    updated_at: datetime


class RenderCreate(BaseModel):
    project_id: str
    format: Literal["svg", "png", "both"]
    diagram_id: str | None = None


class RenderRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    project_id: str
    diagram_id: str | None
    status: Literal["queued", "running", "ok", "error"]
    format: Literal["svg", "png", "both"]
    outputs: list | dict
    started_at: datetime | None
    finished_at: datetime | None
    error: str | None
