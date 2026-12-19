from pathlib import Path
from statistics import mean, pstdev

from backend.pose_detector import LandmarkFrame, PoseDependencyError, detect_pose_frames


class VideoProcessingError(ValueError):
    """Raised when a clip cannot produce useful movement observations."""


def _mean_point(frame: LandmarkFrame, left: str, right: str) -> tuple[float, float] | None:
    points = [frame.landmarks[key] for key in (left, right) if key in frame.landmarks]
    if not points:
        return None
    return mean(point[0] for point in points), mean(point[1] for point in points)


def _movement(points: list[tuple[float, float]]) -> float | None:
    if len(points) < 2:
        return None
    return mean(
        ((points[index][0] - points[index - 1][0]) ** 2 + (points[index][1] - points[index - 1][1]) ** 2) ** 0.5
        for index in range(1, len(points))
    )


def analyze_video(video_path: Path) -> dict:
    try:
        frames, duration = detect_pose_frames(video_path)
    except PoseDependencyError:
        raise
    except (ValueError, OSError) as error:
        raise VideoProcessingError(str(error)) from error

    pose_frames = [frame for frame in frames if frame.landmarks]
    observations: list[str] = []
    measurements: list[dict] = []
    if len(pose_frames) < 3:
        observations.append(
            "Too few clear full-body landmarks were detected to estimate movement. Try a brighter side-on recording with your full body in frame."
        )
        return {
            "status": "insufficient_data",
            "measurements": measurements,
            "observations": observations,
            "frames_sampled": len(frames),
            "frames_with_pose": len(pose_frames),
            "video_duration_seconds": round(duration, 2),
        }

    head_points = [frame.landmarks["nose"][:2] for frame in pose_frames if "nose" in frame.landmarks]
    head_movement = _movement(head_points)
    if head_movement is not None:
        measurements.append({
            "name": "Head landmark movement",
            "value": round(head_movement, 4),
            "unit": "frame diagonals",
            "description": "Mean frame-to-frame nose-landmark displacement, normalized to the frame diagonal. Camera motion can affect this value.",
        })
        observations.append(
            "The nose landmark moved an average of "
            f"{head_movement:.4f} frame diagonals between sampled frames. This describes visible head movement only; it is not a batting-stability grade."
        )
    else:
        observations.append("Head movement could not be estimated because the nose landmark was not consistently visible.")

    hip_centres = [point for frame in pose_frames if (point := _mean_point(frame, "left_hip", "right_hip")) is not None]
    ankle_points = [point for frame in pose_frames if (point := _mean_point(frame, "left_ankle", "right_ankle")) is not None]
    torso_movement = _movement(hip_centres)
    foot_movement = _movement(ankle_points)
    if foot_movement is not None:
        measurements.append({
            "name": "Ankle midpoint movement",
            "value": round(foot_movement, 4),
            "unit": "frame diagonals",
            "description": "Mean frame-to-frame movement of the visible ankle midpoint, normalized to the frame diagonal; this does not identify which foot leads.",
        })
        observations.append(
            "The midpoint between visible ankles moved an average of "
            f"{foot_movement:.4f} frame diagonals between sampled frames. The clip alone does not reliably identify the front foot."
        )
    else:
        observations.append("Foot movement could not be estimated because ankle landmarks were not consistently visible.")
    if torso_movement is not None:
        measurements.append({
            "name": "Hip midpoint movement",
            "value": round(torso_movement, 4),
            "unit": "frame diagonals",
            "description": "Mean frame-to-frame hip-midpoint displacement, normalized to the frame diagonal; camera motion can affect this value.",
        })
        observations.append(
            "The hip midpoint moved an average of "
            f"{torso_movement:.4f} frame diagonals between sampled frames. This is a movement observation, not an assessment of body balance."
        )
    else:
        observations.append("Body movement could not be estimated because hip landmarks were not consistently visible.")

    return {
        "status": "complete",
        "measurements": measurements,
        "observations": observations,
        "frames_sampled": len(frames),
        "frames_with_pose": len(pose_frames),
        "video_duration_seconds": round(duration, 2),
    }
