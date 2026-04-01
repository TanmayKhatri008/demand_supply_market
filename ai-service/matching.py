from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

router = APIRouter()


class Job(BaseModel):
    id: str
    title: str
    requiredSkills: List[str]
    company: Optional[str] = ""
    location: Optional[str] = ""


class MatchRequest(BaseModel):
    seekerSkills: List[str]
    jobs: List[Job]


class MatchResult(BaseModel):
    jobId: str
    title: str
    company: str
    location: str
    matchScore: float
    matchedSkills: List[str]
    missingSkills: List[str]


@router.post("/match", response_model=List[MatchResult])
def match_jobs(req: MatchRequest):
    """
    Match seeker skills against a list of jobs using TF-IDF + Cosine Similarity.
    Returns jobs ranked by match score.
    """
    if not req.seekerSkills or not req.jobs:
        return []

    seeker_text = " ".join([s.lower().strip() for s in req.seekerSkills])
    results = []

    # Build corpus: seeker skills + each job's required skills
    job_texts = []
    for job in req.jobs:
        job_text = " ".join([s.lower().strip() for s in job.requiredSkills])
        job_texts.append(job_text)

    corpus = [seeker_text] + job_texts

    # TF-IDF Vectorization
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(corpus)

    # Cosine similarity between seeker (index 0) and each job
    seeker_vector = tfidf_matrix[0:1]
    job_vectors = tfidf_matrix[1:]

    similarities = cosine_similarity(seeker_vector, job_vectors).flatten()

    for i, job in enumerate(req.jobs):
        score = round(float(similarities[i]) * 100, 1)

        seeker_lower = [s.lower().strip() for s in req.seekerSkills]
        job_lower = [s.lower().strip() for s in job.requiredSkills]

        matched = [s for s in job_lower if any(
            sk in s or s in sk for sk in seeker_lower
        )]
        missing = [s for s in job_lower if s not in matched]

        results.append(MatchResult(
            jobId=job.id,
            title=job.title,
            company=job.company or "",
            location=job.location or "",
            matchScore=score,
            matchedSkills=matched,
            missingSkills=missing
        ))

    # Sort by match score descending
    results.sort(key=lambda x: x.matchScore, reverse=True)
    return results
