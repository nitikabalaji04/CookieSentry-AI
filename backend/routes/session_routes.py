from fastapi import APIRouter, Request
from models.session_model import SessionAnalysisRequest
from services.session_analyzer import analyze_sessions
from services.rate_limiter import limiter

router = APIRouter(
    prefix="/api/sessions",
    tags=["Session Analysis"]
)

@router.post("/analyze")
@limiter.limit("30/minute")
def analyze_session_events(
    request: Request,
    payload: SessionAnalysisRequest
):
    return analyze_sessions(payload.events)