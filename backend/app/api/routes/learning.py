"""FastAPI routes for Carnatic Music Dataset learning endpoints."""

from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.services.carnatic_dataset_service import (
    DatasetNotFoundError,
    InvalidDatasetIdError,
    get_assessment,
    get_composition,
    get_curriculum,
    get_lesson,
    get_level,
    get_ragas,
    get_talas,
    list_compositions,
)

router = APIRouter(prefix="/api/learning", tags=["Learning"])


def _handle_service_call(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except InvalidDatasetIdError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except DatasetNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/curriculum")
def read_curriculum():
    return _handle_service_call(get_curriculum)


@router.get("/levels/{level}")
def read_level(level: int):
    return _handle_service_call(get_level, level)


@router.get("/lessons/{lesson_id}")
def read_lesson(lesson_id: str):
    return _handle_service_call(get_lesson, lesson_id)


@router.get("/compositions")
def read_compositions(
    kind: Optional[str] = Query(default=None),
    raga_id: Optional[str] = Query(default=None),
):
    return _handle_service_call(list_compositions, kind=kind, raga_id=raga_id)


@router.get("/compositions/{composition_id}")
def read_composition(composition_id: str):
    return _handle_service_call(get_composition, composition_id)


@router.get("/assessments/{level}")
def read_assessment(level: int):
    return _handle_service_call(get_assessment, level)


@router.get("/reference/ragas")
def read_ragas():
    return _handle_service_call(get_ragas)


@router.get("/reference/talas")
def read_talas():
    return _handle_service_call(get_talas)
