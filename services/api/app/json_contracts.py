"""Validação de payloads JSON contra os schemas gerados em packages/shared-schemas/generated."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from jsonschema import Draft7Validator
from jsonschema.exceptions import ValidationError as JsonSchemaValidationError

_REPO_ROOT = Path(__file__).resolve().parents[3]
_GENERATED = _REPO_ROOT / "packages" / "shared-schemas" / "generated"


@lru_cache
def _template_definition_validator() -> Draft7Validator:
    path = _GENERATED / "template-definition.json"
    root = json.loads(path.read_text(encoding="utf-8"))
    sub = root["definitions"]["TemplateDefinition"]
    return Draft7Validator(sub)


@lru_cache
def _override_patch_validator() -> Draft7Validator:
    path = _GENERATED / "override-patch.json"
    root = json.loads(path.read_text(encoding="utf-8"))
    sub = root["definitions"]["OverridePatch"]
    return Draft7Validator(sub)


def validate_template_payload(value: object) -> dict:
    if not isinstance(value, dict):
        raise ValueError("payload must be an object")
    try:
        _template_definition_validator().validate(value)
    except JsonSchemaValidationError as e:
        raise ValueError(e.message) from e
    return value


def validate_override_patch(value: object) -> dict:
    if not isinstance(value, dict):
        raise ValueError("override_patch must be an object")
    try:
        _override_patch_validator().validate(value)
    except JsonSchemaValidationError as e:
        raise ValueError(e.message) from e
    return value
