from dataclasses import dataclass
import os
from pathlib import Path
import shutil
import tempfile
from urllib.error import URLError
from urllib.request import urlopen


class PoseDependencyError(RuntimeError):
    """Raised when the optional MediaPipe pose dependency is unavailable."""


POSE_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"


@dataclass
class LandmarkFrame:
    timestamp_seconds: float
    landmarks: dict[str, tuple[float, float, float]]


def _get_pose_model_path() -> Path:
    model_path = Path(tempfile.gettempdir()) / "playiq" / "pose_landmarker_lite.task"
    if model_path.is_file() and model_path.stat().st_size > 0:
        return model_path

    model_path.parent.mkdir(parents=True, exist_ok=True)
    try:
        with tempfile.TemporaryDirectory(dir=model_path.parent) as temp_dir:
            temporary_model = Path(temp_dir) / model_path.name
            with urlopen(POSE_MODEL_URL, timeout=30) as response, temporary_model.open("wb") as output:
                shutil.copyfileobj(response, output)
            if temporary_model.stat().st_size == 0:
                raise OSError("The downloaded pose model is empty.")
            os.replace(temporary_model, model_path)
    except (OSError, URLError) as error:
        raise PoseDependencyError(
            "The pose model could not be downloaded. Check your internet connection and retry video analysis."
        ) from error
    return model_path


def detect_pose_frames(video_path: Path, sample_interval_seconds: float = 0.8, max_frames: int = 40) -> tuple[list[LandmarkFrame], float]:
    try:
        import cv2
        import mediapipe as mp
        from mediapipe.tasks import python as mp_python
        from mediapipe.tasks.python import vision as mp_vision
    except ImportError as error:
        raise PoseDependencyError(
            "Video pose analysis is unavailable. Install backend requirements, including OpenCV and MediaPipe."
        ) from error

    if not hasattr(mp, "Image") or not hasattr(mp_vision, "PoseLandmarker"):
        raise PoseDependencyError("This MediaPipe installation does not provide the Pose Landmarker Tasks API.")

    capture = cv2.VideoCapture(str(video_path))
    if not capture.isOpened():
        capture.release()
        raise ValueError("The uploaded video could not be opened. Try a supported MP4, MOV, or WebM file.")

    fps = capture.get(cv2.CAP_PROP_FPS)
    frame_count = capture.get(cv2.CAP_PROP_FRAME_COUNT)
    duration = frame_count / fps if fps and fps > 0 else 0.0
    if duration <= 0:
        capture.release()
        raise ValueError("The video duration could not be read. Try re-exporting the video.")

    interval = max(1, int(fps * sample_interval_seconds)) if fps else 1
    sampled_frames: list[LandmarkFrame] = []
    try:
        model_path = _get_pose_model_path()
        options = mp_vision.PoseLandmarkerOptions(
            base_options=mp_python.BaseOptions(model_asset_path=str(model_path)),
            running_mode=mp_vision.RunningMode.VIDEO,
            num_poses=1,
            min_pose_detection_confidence=0.5,
            min_pose_presence_confidence=0.5,
            min_tracking_confidence=0.5,
        )
        with mp_vision.PoseLandmarker.create_from_options(options) as pose:
            frame_index = 0
            while len(sampled_frames) < max_frames:
                ok, frame = capture.read()
                if not ok:
                    break
                if frame_index % interval == 0:
                    height, width = frame.shape[:2]
                    if min(height, width) < 160:
                        frame_index += 1
                        continue
                    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    result = pose.detect_for_video(
                        mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame),
                        int(frame_index / fps * 1000),
                    )
                    if result.pose_landmarks:
                        points = result.pose_landmarks[0]
                        selected = {
                            "nose": 0,
                            "left_shoulder": 11,
                            "right_shoulder": 12,
                            "left_hip": 23,
                            "right_hip": 24,
                            "left_ankle": 27,
                            "right_ankle": 28,
                            "left_foot": 31,
                            "right_foot": 32,
                        }
                        landmarks = {
                            name: (
                                float(points[index].x),
                                float(points[index].y),
                                float(points[index].visibility),
                            )
                            for name, index in selected.items()
                            if index < len(points)
                            and points[index].visibility is not None
                            and points[index].visibility >= 0.5
                        }
                        sampled_frames.append(LandmarkFrame(frame_index / fps, landmarks))
                frame_index += 1
    finally:
        capture.release()

    return sampled_frames, duration
