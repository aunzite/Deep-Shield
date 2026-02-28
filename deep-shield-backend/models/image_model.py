from functools import lru_cache
from typing import Tuple

import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification


IMAGE_MODEL_NAME = "google/vit-base-patch16-224"


class ImageDeepfakeModel:
    """
    Wrapper around a pretrained image classification model.

    This does not perform true deepfake detection but instead uses the
    model's confidence on natural images as a proxy: lower confidence
    is treated as higher likelihood of being AI-generated.
    """

    def __init__(self) -> None:
        self.processor = AutoImageProcessor.from_pretrained(IMAGE_MODEL_NAME)
        self.model = AutoModelForImageClassification.from_pretrained(IMAGE_MODEL_NAME)
        self.model.eval()

    def predict_ai_probability(self, image: Image.Image) -> Tuple[float, str]:
        inputs = self.processor(images=image, return_tensors="pt")

        with torch.no_grad():
            outputs = self.model(**inputs)
            logits = outputs.logits
            probs = torch.softmax(logits, dim=-1)
            max_prob, pred_idx = torch.max(probs, dim=-1)

        max_prob_val = float(max_prob.item())
        # Heuristic: when the classifier is uncertain about any known class,
        # we treat that as a higher chance that the image is synthetic.
        ai_probability = 1.0 - max_prob_val
        ai_probability = max(0.0, min(1.0, ai_probability))

        predicted_label = self.model.config.id2label.get(int(pred_idx.item()), "Unknown")
        explanation = (
            f"The vision model predicts this image as '{predicted_label}' "
            f"with confidence {max_prob_val:.2f}. Lower confidence is treated as a "
            "higher likelihood that the image is AI-generated."
        )

        return ai_probability, explanation


@lru_cache(maxsize=1)
def get_image_model() -> ImageDeepfakeModel:
    """
    Lazily load and cache the image model so it is only loaded once
    per process.
    """

    return ImageDeepfakeModel()

