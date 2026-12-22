"""FastAPI routes for persistent MUSICKLY gamification."""

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.gamification_service import (
    get_gamification_state,
    record_challenge_activity,
    record_lesson_completion,
)

router = APIRouter(prefix="/api/gamification", tags=["Gamification"])


class LessonCompleteRequest(BaseModel):
    lesson_id: str
    stars: int = Field(default=1, ge=1, le=3)


@router.get("/state")
def read_gamification_state():
    return get_gamification_state()


@router.post("/lesson-complete")
def post_lesson_complete(payload: LessonCompleteRequest):
    return record_lesson_completion(lesson_id=payload.lesson_id, stars=payload.stars)


@router.post("/challenge-activity")
def post_challenge_activity():
    return record_challenge_activity()
