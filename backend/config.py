from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.0-flash"
    google_embedding_model: str = "models/text-embedding-004"
    database_url: str = "sqlite:///./playiq.db"
    frontend_origin: str = "http://localhost:5173"
    max_video_size_mb: int = 100
    upload_directory: str = "./uploads"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
