# PlayIQ AI — Your Personal AI Sports Coach

PlayIQ AI is a responsive prototype for beginner and amateur cricket batters. It connects practice clips, movement observations, cricket fundamentals, a weekly plan, and a session history in one coaching workflow.

> **Prototype status:** The interface includes clearly marked sample data. Video analysis requires the optional OpenCV/MediaPipe dependencies and can only report visible body-landmark movement. It does not grade complete batting technique. Grounded AI chat requires a Gemini API key and Google embedding access.
> Video analysis uses the MediaPipe Pose Landmarker Tasks API. Its lightweight model is downloaded on first use and cached in the operating system's temporary directory.

## Features

- Landing page and responsive player workspace
- Practice-session dashboard and progress charts
- MP4, MOV, and WebM upload flow with size/type validation
- OpenCV video sampling and MediaPipe Pose landmark observations
- Movement measurements for head, ankle midpoint, and hip midpoint
- Cricket coaching knowledge retrieval with LangChain, Google embeddings, and FAISS
- Gemini-backed coach replies grounded in retrieved notes and player session history
- Weekly training plan generation and exercise completion tracking in the UI
- SQLite persistence through SQLAlchemy

## Technology

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts, React Router
- **Backend:** Python 3.10+, FastAPI, Pydantic Settings, SQLAlchemy, SQLite
- **AI:** Gemini via LangChain, Google Generative AI embeddings, FAISS
- **Computer vision:** OpenCV and MediaPipe Pose

## Project layout

```text
playIQ/
├── backend/
│   ├── knowledge/              # Beginner cricket coaching notes for retrieval
│   ├── analytics.py            # Dashboard and progress summaries
│   ├── chatbot.py              # Gemini coach and player-history context
│   ├── config.py               # Environment-based settings
│   ├── database.py             # SQLAlchemy engine and session
│   ├── main.py                 # FastAPI app and API routes
│   ├── models.py               # SQLite/SQLAlchemy tables
│   ├── pose_detector.py        # MediaPipe frame landmarks
│   ├── rag.py                  # Document splitting, embeddings, FAISS retrieval
│   ├── schemas.py              # Validated request/response models
│   └── video_analyzer.py       # Movement observations from sampled frames
├── src/
│   ├── App.jsx                 # Page routes and reusable UI sections
│   ├── api.js                  # Frontend API requests
│   ├── data.js                 # Clearly labelled demo data
│   └── styles.css              # Responsive design system
├── .env.example
├── package.json
└── README.md
```

## Requirements

- Node.js 20+ and npm
- Python 3.10–3.12
- Optional: a Gemini API key for AI chat and Google embedding access

## Installation

1. Install frontend packages:

   ```bash
   npm install
   ```

2. Create and activate a Python virtual environment:

   **Windows PowerShell**

   ```powershell
   py -3.12 -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   **macOS/Linux**

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. Install backend packages:

   ```bash
   python -m pip install -r backend/requirements.txt
   ```

## Run the frontend

From the project root:

```bash
npm run dev
```

Open the Vite URL printed in your terminal (normally `http://localhost:5173`). The dashboard and other coaching pages use labelled local sample data and can be explored without the API.

## Run the backend

From the project root, activate the virtual environment and start FastAPI:

```bash
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

The API health check is at `http://localhost:8000/api/health`; interactive API documentation is at `http://localhost:8000/docs`. SQLite creates `playiq.db` in the current directory and initializes a few clearly marked demo sessions.

## Environment variables

Copy `.env.example` to `.env` in the project root. Add your own Gemini key only to your local `.env` file:

```text
GEMINI_API_KEY=your-key-here
GEMINI_MODEL=gemini-2.0-flash
GOOGLE_EMBEDDING_MODEL=models/text-embedding-004
DATABASE_URL=sqlite:///./playiq.db
FRONTEND_ORIGIN=http://localhost:5173
MAX_VIDEO_SIZE_MB=100
UPLOAD_DIRECTORY=./uploads
VITE_API_BASE_URL=http://localhost:8000
```

Never put a Gemini key in frontend code or commit `.env`. Without a key, chat returns a clear `503` setup message; other demo features remain usable. The RAG index is built from the Markdown knowledge files when a grounded chat is first requested.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check API availability |
| `POST` | `/api/chat` | Grounded Gemini response with retrieved cricket notes and player-session context |
| `POST` | `/api/analyze-video` | Upload one supported practice video for movement observations |
| `GET` | `/api/dashboard` | Player dashboard summary |
| `GET` | `/api/sessions` | Recent practice history |
| `POST` | `/api/training-plan` | Create and persist a beginner-friendly weekly plan |
| `GET` | `/api/progress` | Session totals and history |

`POST /api/chat` JSON example:

```json
{
  "message": "How can I practise a balanced front-foot stride?",
  "history": []
}
```

`POST /api/analyze-video` expects multipart form data with a `video` file. Uploads are limited to the configured size and deleted from the temporary upload directory after analysis. The API reports landmarks and movement units rather than a made-up batting score. Camera angle, occlusion, frame quality, and handedness can affect interpretation.

## Beginner-friendly implementation guide

1. **Start at `src/App.jsx`:** page components show how React state, reusable cards, and routes connect.
2. **Look at `src/data.js`:** the app has realistic local examples so the interface works before a backend is configured.
3. **Follow one API call:** `src/api.js` sends the coach and video requests to FastAPI.
4. **Open `backend/main.py`:** routes validate requests and delegate work to smaller modules.
5. **Read `backend/video_analyzer.py`:** it turns sampled landmarks into carefully worded measurements and observations.
6. **Explore `backend/rag.py` and `backend/knowledge/`:** coaching notes are split, embedded, indexed with FAISS, and retrieved before Gemini is prompted.
7. **Inspect `backend/models.py`:** SQLAlchemy models keep player, session, analysis, conversation, plan, and exercise records.

## Future improvements

- Add account authentication and per-player data isolation
- Add consent, retention controls, and secure private video storage
- Provide coach-reviewed annotations for pose observations
- Add video frame overlays and selectable camera/handedness settings
- Add richer session comparison and persisted exercise completion endpoints
- Add backend and frontend automated test suites
- Add hosted deployment, observability, and rate limiting
