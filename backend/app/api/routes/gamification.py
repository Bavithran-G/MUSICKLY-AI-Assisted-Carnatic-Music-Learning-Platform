"""FastAPI routes for persistent per-user MUSICKLY gamification."""

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field

from app.services.auth_service import get_session_user
from app.services.gamification_service import (
    get_gamification_state,
    record_challenge_activity,
    record_lesson_completion,
    record_practice_completion,
    record_quiz_completion,
)

router = APIRouter(prefix="/api/gamification", tags=["Gamification"])


def require_user_id(authorization: str = Header(default="")) -> str:
    token = authorization.replace("Bearer ", "").strip()
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user = get_session_user(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return str(user["id"])


class LessonCompleteRequest(BaseModel):
    lesson_id: str = Field(..., min_length=1)
    stars: int = Field(default=1, ge=1, le=3)


class PracticeCompleteRequest(BaseModel):
    activity_type: str = Field(..., min_length=1)
    activity_id: str = Field(..., min_length=1)
    title: str = Field(..., min_length=1)
    accuracy: float = Field(default=0.0, ge=0.0, le=100.0)
    duration_seconds: int = Field(default=0, ge=0)


class QuizCompleteRequest(BaseModel):
    quiz_type: str = Field(..., min_length=1)
    quiz_id: str = Field(..., min_length=1)
    title: str = Field(..., min_length=1)
    score: int = Field(default=0, ge=0)
    max_score: int = Field(default=100, ge=1)
    accuracy: float = Field(default=0.0, ge=0.0, le=100.0)
    repeatable_daily: bool = False


@router.get("/state")
def read_gamification_state(user_id: str = Depends(require_user_id)):
    return get_gamification_state(user_id=user_id)


@router.post("/lesson-complete")
def post_lesson_complete(
    payload: LessonCompleteRequest,
    user_id: str = Depends(require_user_id),
):
    return record_lesson_completion(
        lesson_id=payload.lesson_id,
        stars=payload.stars,
        user_id=user_id,
    )


@router.post("/practice-complete")
def post_practice_complete(
    payload: PracticeCompleteRequest,
    user_id: str = Depends(require_user_id),
):
    return record_practice_completion(
        activity_type=payload.activity_type,
        activity_id=payload.activity_id,
        title=payload.title,
        accuracy=payload.accuracy,
        duration_seconds=payload.duration_seconds,
        user_id=user_id,
    )


@router.post("/quiz-complete")
def post_quiz_complete(
    payload: QuizCompleteRequest,
    user_id: str = Depends(require_user_id),
):
    return record_quiz_completion(
        quiz_type=payload.quiz_type,
        quiz_id=payload.quiz_id,
        title=payload.title,
        score=payload.score,
        max_score=payload.max_score,
        accuracy=payload.accuracy,
        repeatable_daily=payload.repeatable_daily,
        user_id=user_id,
    )


@router.post("/challenge-activity")
def post_challenge_activity(user_id: str = Depends(require_user_id)):
    return record_challenge_activity(user_id=user_id)
