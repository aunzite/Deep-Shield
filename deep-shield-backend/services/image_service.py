from io import BytesIO
from typing import Dict, Any

from PIL import Image

from models.image_model import get_image_model


def _confidence_from_probability(p: float) -> str:
    if p > 0.75:
        return "High"
    if p >= 0.4:
        return "Medium"
    return "Low"


def analyze_image(file_bytes: bytes) -> Dict[str, Any]:
    """
    Analyze an uploaded image and estimate the probability that it is AI-generated.
    """

    try:
        image = Image.open(BytesIO(file_bytes)).convert("RGB")
    except Exception as exc:  # noqa: BLE001
        raise ValueError("Invalid or corrupted image file.") from exc

    model = get_image_model()
    ai_probability, model_explanation = model.predict_ai_probability(image)
    confidence_level = _confidence_from_probability(ai_probability)

    explanation = (
        f"Estimated AI-generation probability: {ai_probability:.2f} "
        f"with {confidence_level} confidence. "
        f"{model_explanation}"
    )

    return {
        "ai_probability": ai_probability,
        "confidence_level": confidence_level,
        "explanation": explanation,
    }

