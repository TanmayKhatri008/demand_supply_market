from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from matching import router as matching_router
from gap_analysis import router as gap_router
from sentiment import router as sentiment_router

app = FastAPI(
    title="Placement Portal AI Service",
    description="AI/ML microservice for skill matching, gap analysis, and sentiment analysis",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(matching_router, prefix="/api", tags=["Skill Matching"])
app.include_router(gap_router, prefix="/api", tags=["Gap Analysis"])
app.include_router(sentiment_router, prefix="/api", tags=["Sentiment"])

@app.get("/")
def health():
    return {"status": "ok", "service": "AI Microservice"}
