from datetime import datetime

from pydantic import BaseModel, Field


class ChatHistoryMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[ChatHistoryMessage] = Field(default_factory=list, max_length=20)


class ChatResponse(BaseModel):
    reply: str
    sources: list[str] = Field(default_factory=list)
    conversation_id: int | None = None
    mode: str = "grounded"


class TrainingPlanRequest(BaseModel):
    focus: str = Field(default="Front-foot commitment", min_length=2, max_length=120)
    available_days: list[int] = Field(default_factory=lambda: [0, 1, 2, 3, 4, 5, 6], max_length=7)
    minutes_per_session: int = Field(default=30, ge=10, le=120)


class TrainingExerciseResponse(BaseModel):
    title: str
    description: str
    duration_minutes: int
    day_of_week: int
    difficulty: str
    is_completed: bool = False


class TrainingPlanResponse(BaseModel):
    plan_id: int
    focus: str
    exercises: list[TrainingExerciseResponse]
    is_demo: bool = True


class SessionResponse(BaseModel):
    id: int
    session_type: str
    focus: str
    duration_minutes: int
    indicator_value: float | None
    is_demo: bool
    created_at: datetime


class DashboardResponse(BaseModel):
    player_name: str
    skill_level: str
    sessions_this_month: int
    training_minutes_this_month: int
    latest_indicator: float | None
    current_focus: str
    sessions: list[SessionResponse]
    is_demo: bool


class Measurement(BaseModel):
    name: str
    value: float
    unit: str
    description: str


class VideoAnalysisResponse(BaseModel):
    status: str
    measurements: list[Measurement]
    observations: list[str]
    frames_sampled: int
    frames_with_pose: int
    video_duration_seconds: float
    disclaimer: str
    is_demo: bool = False
