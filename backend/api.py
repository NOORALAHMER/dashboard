# =========================================
# FastAPI Backend for Traffic Dashboard
# =========================================

import os
import time
import uuid
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from pipeline.main import BASE_DIR, OUTPUTS_DIR, run_full_pipeline

UPLOADS_DIR = BASE_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)
OUTPUTS_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv"}
MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "500"))

app = FastAPI(title="Traffic Accident Detection API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/outputs", StaticFiles(directory=str(OUTPUTS_DIR)), name="outputs")


@app.get("/")
def root():
    return {"message": "Traffic Accident Detection API is running", "endpoint": "/api/analyze-video"}


@app.get("/health")
def health():
    return {"status": "online"}


@app.post("/api/analyze-video")
async def analyze_video(video: UploadFile = File(...)):
    if not video.filename:
        raise HTTPException(status_code=400, detail="No video file uploaded.")

    ext = Path(video.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported video format: {ext}")

    run_id = f"{int(time.time())}_{uuid.uuid4().hex[:8]}"
    upload_path = UPLOADS_DIR / f"{run_id}{ext}"

    size = 0
    max_bytes = MAX_UPLOAD_MB * 1024 * 1024
    try:
        with upload_path.open("wb") as f:
            while chunk := await video.read(1024 * 1024):
                size += len(chunk)
                if size > max_bytes:
                    upload_path.unlink(missing_ok=True)
                    raise HTTPException(status_code=413, detail=f"Video exceeds {MAX_UPLOAD_MB} MB limit.")
                f.write(chunk)

        result = run_full_pipeline(str(upload_path), run_id=run_id, device=os.getenv("DEVICE", "cpu"))
        result["run_id"] = run_id
        return result
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail={"message": "Pipeline failed", "error": str(exc)})


@app.get("/api/result/{run_id}")
def get_result(run_id: str):
    result_path = OUTPUTS_DIR / run_id / "result.json"
    if not result_path.exists():
        raise HTTPException(status_code=404, detail="Result not found.")
    return FileResponse(result_path, media_type="application/json")
