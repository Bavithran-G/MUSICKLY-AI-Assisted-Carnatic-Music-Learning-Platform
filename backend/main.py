
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.learning import router as learning_router
from app.api.routes.gamification import router as gamification_router
from app.api.routes.auth import router as auth_router

app = FastAPI(
    title="Musickly API",
    description="Real-time Carnatic Music Learning Platform",
    version="1.0.0"
)

# Allow our React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(learning_router)
app.include_router(gamification_router)
app.include_router(auth_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Musickly!",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/api/status")
def api_status():
    return {
        "app": "MUSICKLY",
        "status": "online",
        "message": "Your Carnatic music journey starts here!",
        "modules": {
            "piano_studio": "under_development",
            "shruti_check": "under_development",
            "academy": "under_development",
            "vocal_studio": "under_development",
            "games": "under_development"
        }
    }
