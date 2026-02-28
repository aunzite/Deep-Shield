from typing import Dict, Any, List

from models.text_model import get_text_model


FLAGGED_KEYWORDS = [
    "BREAKING",
    "SHOCKING",
    "SECRET",
    "EXPOSED",
    "YOU WON’T BELIEVE",
    "YOU WONT BELIEVE",
    "YOU WON'T BELIEVE",
]


def _risk_level_from_score(score: float) -> str:
    if score > 0.75:
        return "High"
    if score >= 0.4:
        return "Medium"
    return "Low"


def _find_flagged_phrases(headline: str) -> List[str]:
    upper = headline.upper()
    found: List[str] = []
    for kw in FLAGGED_KEYWORDS:
        if kw in upper:
            found.append(kw)
    return found


def analyze_headline(headline: str) -> Dict[str, Any]:
    """
    Analyze a news headline for emotional tone, sensationalism, and risk.
    """

    text_model = get_text_model()
    sentiment = text_model.analyze(headline)

    base_score = sentiment["score"]
    # Boost manipulation score when sentiment is strongly positive/negative
    manipulation_score = base_score

    flagged_phrases = _find_flagged_phrases(headline)
    if flagged_phrases:
        manipulation_score = min(1.0, manipulation_score + 0.2)

    risk_level = _risk_level_from_score(manipulation_score)

    tone = "neutral"
    if sentiment["label"].upper() == "POSITIVE":
        tone = "strongly positive"
    elif sentiment["label"].upper() == "NEGATIVE":
        tone = "strongly negative"

    parts = [
        f"The headline has a {tone} emotional tone (sentiment score {base_score:.2f}).",
    ]

    if flagged_phrases:
        parts.append(
            "It contains potentially sensational phrases such as "
            + ", ".join(f'"{p}"' for p in flagged_phrases)
            + ".",
        )
    else:
        parts.append("No highly sensational buzzwords from the watchlist were detected.")

    if risk_level == "High":
        parts.append(
            "Overall manipulation risk is **high**. Treat this headline with caution, "
            "verify the source, and look for corroborating reports.",
        )
    elif risk_level == "Medium":
        parts.append(
            "Overall manipulation risk is **medium**. Some elements suggest emotional framing "
            "or partial information; consider reading beyond the headline.",
        )
    else:
        parts.append(
            "Overall manipulation risk is **low**, but it is still good practice to check "
            "the full article and source credibility.",
        )

    summary = " ".join(parts)

    return {
        "manipulation_score": manipulation_score,
        "risk_level": risk_level,
        "flagged_phrases": flagged_phrases,
        "summary": summary,
    }

