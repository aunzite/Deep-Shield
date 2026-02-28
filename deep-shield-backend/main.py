from typing import List

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from services.image_service import analyze_image
from services.text_service import analyze_headline


class HeadlineRequest(BaseModel):
    headline: str = Field(..., min_length=5, description="News headline to analyze")


class ImageAnalysisResponse(BaseModel):
    ai_probability: float = Field(..., ge=0.0, le=1.0)
    confidence_level: str
    explanation: str


class HeadlineAnalysisResponse(BaseModel):
    manipulation_score: float = Field(..., ge=0.0, le=1.0)
    risk_level: str
    flagged_phrases: List[str]
    summary: str


app = FastAPI(
    title="DeepShield Backend",
    description="API for image deepfake estimation and headline manipulation analysis.",
    version="1.0.0",
)


origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["health"])
def health_check() -> dict:
    return {"status": "ok", "service": "DeepShield backend"}


@app.post(
    "/analyze-image",
    response_model=ImageAnalysisResponse,
    tags=["analysis"],
)
async def analyze_image_endpoint(file: UploadFile = File(...)) -> JSONResponse:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    try:
        file_bytes = await file.read()
        result = analyze_image(file_bytes)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve)) from ve
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=500,
            detail="Unexpected error while analyzing image.",
        ) from exc

    return JSONResponse(content=result)


@app.post(
    "/analyze-headline",
    response_model=HeadlineAnalysisResponse,
    tags=["analysis"],
)
async def analyze_headline_endpoint(payload: HeadlineRequest) -> JSONResponse:
    headline_text = payload.headline.strip()
    if not headline_text:
        raise HTTPException(status_code=400, detail="Headline cannot be empty.")

    try:
        result = analyze_headline(headline_text)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=500,
            detail="Unexpected error while analyzing headline.",
        ) from exc

    return JSONResponse(content=result)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

