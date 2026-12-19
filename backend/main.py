import json
import tempfile
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.analytics import dashboard_summary, get_or_create_demo_player, progress_summary, seed_demo_sessions
from backend.chatbot import generate_coach_reply
from backend.config import get_settings
from backend.database import SessionLocal, get_db, initialize_database
from backend.models import CompletedExercise, PracticeSession, TrainingPlan, VideoAnalysisResult
from backend.schemas import (
    ChatRequest,
    ChatResponse,
    DashboardResponse,
    SessionResponse,
    TrainingExerciseResponse,
    TrainingPlanRequest,
    TrainingPlanResponse,
    VideoAnalysisResponse,
)
from backend.video_analyzer import VideoProcessingError, analyze_video
from backend.pose_detector import PoseDependencyError

settings = get_settings()
MAX_UPLOAD_BYTES = settings.max_video_size_mb * 1024 * 1024
ALLOWED_EXTENSIONS = {".mp4", ".mov", ".webm"}
ALLOWED_CONTENT_TYPES = {"video/mp4", "video/quicktime", "video/webm", "application/octet-stream"}


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    with SessionLocal() as db:
        seed_demo_sessions(db)
    yield


app = FastAPI(
    title="PlayIQ AI API",
    description="Beginner-friendly cricket coaching, practice history, and movement analysis API.",
    version="1.0.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "service": "PlayIQ AI API"}


@app.get("/api/dashboard", response_model=DashboardResponse)
def dashboard(db: Session = Depends(get_db)) -> dict:
    return dashboard_summary(db)


@app.get("/api/sessions", response_model=list[SessionResponse])
def sessions(limit: int = 50, db: Session = Depends(get_db)) -> list[PracticeSession]:
    if limit < 1 or limit > 100:
        raise HTTPException(status_code=422, detail="Limit must be between 1 and 100.")
    player = get_or_create_demo_player(db)
    return list(db.scalars(
        select(PracticeSession)
        .where(PracticeSession.player_id == player.id)
        .order_by(PracticeSession.created_at.desc())
        .limit(limit)
    ))


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest, db: Session = Depends(get_db)) -> dict:
    player = get_or_create_demo_player(db)
    try:
        return generate_coach_reply(db, player, payload)
    except RuntimeError as error:
        db.rollback()
        raise HTTPException(status_code=503, detail=str(error)) from error
    except Exception as error:
        db.rollback()
        raise HTTPException(status_code=502, detail="The grounded AI coach request failed. Check Gemini configuration and try again.") from error


@app.post("/api/analyze-video", response_model=VideoAnalysisResponse)
async def analyze_practice_video(video: UploadFile = File(...), db: Session = Depends(get_db)) -> dict:
    extension = Path(video.filename or "").suffix.lower()
    if extension not in ALLOWED_EXTENSIONS or video.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=415, detail="Upload an MP4, MOV, or WebM video.")
    if not video.filename or len(video.filename) > 255:
        raise HTTPException(status_code=422, detail="The video filename is invalid.")

    upload_dir = Path(settings.upload_directory)
    upload_dir.mkdir(parents=True, exist_ok=True)
    temp_path: Path | None = None
    total_bytes = 0
    try:
        with tempfile.NamedTemporaryFile(dir=upload_dir, suffix=extension, delete=False) as temp_file:
            temp_path = Path(temp_file.name)
            while chunk := await video.read(1024 * 1024):
                total_bytes += len(chunk)
                if total_bytes > MAX_UPLOAD_BYTES:
                    raise HTTPException(status_code=413, detail=f"Video exceeds the {settings.max_video_size_mb} MB upload limit.")
                temp_file.write(chunk)
        if total_bytes == 0:
            raise HTTPException(status_code=422, detail="The uploaded video is empty.")
        result = analyze_video(temp_path)
        player = get_or_create_demo_player(db)
        session = PracticeSession(
            player_id=player.id,
            session_type="Video analysis",
            focus="Movement review",
            duration_minutes=max(1, round(result["video_duration_seconds"] / 60)),
            is_demo=False,
        )
        db.add(session)
        db.flush()
        saved = VideoAnalysisResult(
            session_id=session.id,
            status=result["status"],
            observations_json=json.dumps(result["observations"]),
            measurements_json=json.dumps(result["measurements"]),
            frame_count=result["frames_sampled"],
        )
        db.add(saved)
        db.commit()
        result["disclaimer"] = (
            "Pose landmarks describe visible movement only. They do not determine complete batting technique, "
            "shot quality, or professional performance."
        )
        return result
    except HTTPException:
        db.rollback()
        raise
    except PoseDependencyError as error:
        db.rollback()
        raise HTTPException(status_code=503, detail=str(error)) from error
    except VideoProcessingError as error:
        db.rollback()
        raise HTTPException(status_code=422, detail=str(error)) from error
    except Exception as error:
        db.rollback()
        raise HTTPException(status_code=500, detail="Video processing failed. Try another clip with your full body visible.") from error
    finally:
        await video.close()
        if temp_path and temp_path.exists():
            temp_path.unlink()


@app.post("/api/training-plan", response_model=TrainingPlanResponse)
def create_training_plan(payload: TrainingPlanRequest, db: Session = Depends(get_db)) -> dict:
    if any(day < 0 or day > 6 for day in payload.available_days):
        raise HTTPException(status_code=422, detail="Available days must be numbered 0 (Monday) through 6 (Sunday).")
    player = get_or_create_demo_player(db)
    plan = TrainingPlan(player_id=player.id, focus=payload.focus, is_demo=True)
    db.add(plan)
    db.flush()
    drills = [
        ("Shadow batting: balanced stride", "Rehearse a slow forward stride, pause at a balanced finish, then reset.", "beginner"),
        ("Footwork line-step drill", "Step toward an imagined line with a controlled stride; stay comfortable and steady.", "beginner"),
        ("Gentle-feed front-foot practice", "Practice with a qualified coach or gentle feed; focus on a comfortable balanced finish.", "beginner"),
        ("Mobility and recovery", "Easy mobility and light movement. Stop if you feel pain or discomfort.", "easy"),
        ("Batting stance check-in", "Revisit a relaxed stance, then shadow a few controlled straight drives.", "beginner"),
        ("Balance and coordination", "Try comfortable single-leg balance near stable support, then rest.", "easy"),
        ("Video reflection", "Review one short practice clip and write down a question for your coach.", "easy"),
    ]
    exercises = []
    for day in payload.available_days:
        title, description, difficulty = drills[day]
        exercise = CompletedExercise(
            plan_id=plan.id,
            title=title,
            description=description,
            duration_minutes=payload.minutes_per_session,
            day_of_week=day,
            difficulty=difficulty,
        )
        db.add(exercise)
        exercises.append(exercise)
    db.commit()
    return {
        "plan_id": plan.id,
        "focus": plan.focus,
        "exercises": [TrainingExerciseResponse.model_validate(item, from_attributes=True) for item in exercises],
        "is_demo": True,
    }


@app.get("/api/progress")
def progress(db: Session = Depends(get_db)) -> dict:
    summary = progress_summary(db)
    history = summary.pop("sessions")
    summary["sessions"] = [SessionResponse.model_validate(item, from_attributes=True).model_dump(mode="json") for item in history]
    return summary
