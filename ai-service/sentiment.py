from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()

# Sentiment keyword dictionaries
POSITIVE_WORDS = {
    'great', 'excellent', 'amazing', 'good', 'wonderful', 'fantastic',
    'happy', 'love', 'best', 'awesome', 'helpful', 'satisfied',
    'professional', 'smooth', 'perfect', 'recommend', 'thank',
    'outstanding', 'brilliant', 'impressive', 'supportive', 'friendly',
    'efficient', 'reliable', 'dedicated', 'exceptional', 'superb',
    'pleasant', 'delightful', 'grateful', 'pleased', 'commendable'
}

NEGATIVE_WORDS = {
    'bad', 'terrible', 'awful', 'poor', 'horrible', 'worst',
    'hate', 'unhappy', 'disappointed', 'unprofessional', 'rude',
    'slow', 'unfair', 'fraud', 'scam', 'complaint', 'issue',
    'problem', 'delay', 'unresponsive', 'misleading', 'frustrating',
    'incompetent', 'negligent', 'careless', 'dishonest', 'unreliable',
    'offensive', 'pathetic', 'useless', 'waste', 'regret'
}

INTENSIFIERS = {'very', 'extremely', 'highly', 'absolutely', 'totally', 'completely', 'really'}
NEGATORS = {'not', "n't", 'never', 'no', 'neither', 'hardly', 'barely'}


class SentimentRequest(BaseModel):
    text: str


class SentimentResponse(BaseModel):
    sentiment: str
    confidence: float
    positiveScore: int
    negativeScore: int


class BatchSentimentRequest(BaseModel):
    texts: List[str]


def analyze_text(text: str) -> dict:
    words = text.lower().split()
    positive_count = 0
    negative_count = 0
    negate = False

    for i, word in enumerate(words):
        # Clean punctuation
        clean_word = ''.join(c for c in word if c.isalpha() or c == "'")

        # Check for negators
        if clean_word in NEGATORS or "n't" in clean_word:
            negate = True
            continue

        # Check intensifier
        intensity = 1
        if i > 0:
            prev = ''.join(c for c in words[i - 1] if c.isalpha())
            if prev in INTENSIFIERS:
                intensity = 2

        if clean_word in POSITIVE_WORDS:
            if negate:
                negative_count += intensity
                negate = False
            else:
                positive_count += intensity
        elif clean_word in NEGATIVE_WORDS:
            if negate:
                positive_count += intensity
                negate = False
            else:
                negative_count += intensity
        else:
            negate = False

    total = positive_count + negative_count
    if total == 0:
        return {"sentiment": "neutral", "confidence": 0.5, "positiveScore": 0, "negativeScore": 0}

    if positive_count > negative_count:
        confidence = positive_count / total
        return {"sentiment": "positive", "confidence": round(confidence, 2), "positiveScore": positive_count, "negativeScore": negative_count}
    elif negative_count > positive_count:
        confidence = negative_count / total
        return {"sentiment": "negative", "confidence": round(confidence, 2), "positiveScore": positive_count, "negativeScore": negative_count}
    else:
        return {"sentiment": "neutral", "confidence": 0.5, "positiveScore": positive_count, "negativeScore": negative_count}


@router.post("/sentiment", response_model=SentimentResponse)
def get_sentiment(req: SentimentRequest):
    """Analyze sentiment of a single text."""
    return analyze_text(req.text)


@router.post("/sentiment/batch", response_model=List[SentimentResponse])
def get_batch_sentiment(req: BatchSentimentRequest):
    """Analyze sentiment of multiple texts."""
    return [analyze_text(text) for text in req.texts]
