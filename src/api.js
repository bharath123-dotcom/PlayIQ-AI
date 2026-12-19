const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export async function sendChat(messages) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: messages.at(-1)?.content || "", history: messages.slice(0, -1) }),
  });
  if (!response.ok) throw new Error(`Coach request failed (${response.status}).`);
  return response.json();
}

export async function createTrainingPlan(focus = "Front-foot commitment") {
  const response = await fetch(`${API_BASE}/api/training-plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ focus, available_days: [0, 1, 2, 3, 4, 5, 6], minutes_per_session: 30 }),
  });
  if (!response.ok) throw new Error(`Training plan request failed (${response.status}).`);
  return response.json();
}

export function analyzeVideo(file, onProgress) {
  return new Promise((resolve, reject) => {
    const body = new FormData();
    body.append("video", file);
    const request = new XMLHttpRequest();
    request.open("POST", `${API_BASE}/api/analyze-video`);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        try { resolve(JSON.parse(request.responseText)); }
        catch { reject(new Error("The analysis service returned an unreadable response.")); }
      } else {
        let detail = "Video analysis failed. Please try again.";
        try { detail = JSON.parse(request.responseText).detail || detail; } catch { /* use default message */ }
        reject(new Error(detail));
      }
    };
    request.onerror = () => reject(new Error("Could not reach the analysis service. Check that the backend is running."));
    request.onabort = () => reject(new Error("Video upload was cancelled."));
    request.send(body);
  });
}

export { API_BASE };
