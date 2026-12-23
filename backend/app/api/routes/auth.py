"""FastAPI authentication routes for MUSICKLY."""

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

from app.services.auth_service import (
    AuthError,
    get_session_user,
    login_user,
    logout_session,
    register_user,
)

router = APIRouter(prefix="/api/auth", tags=["Auth"])


class AuthPayload(BaseModel):
    email: str
    password: str


@router.post("/signup")
def signup(payload: AuthPayload):
    try:
        return register_user(payload.email, payload.password)
    except AuthError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/login")
def login(payload: AuthPayload):
    try:
        return login_user(payload.email, payload.password)
    except AuthError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@router.get("/me")
def me(authorization: str = Header(default="")):
    token = authorization.replace("Bearer ", "").strip()
    user = get_session_user(token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {"user": user}


@router.post("/logout")
def logout(authorization: str = Header(default="")):
    token = authorization.replace("Bearer ", "").strip()
    logout_session(token)
    return {"status": "logged_out"}
