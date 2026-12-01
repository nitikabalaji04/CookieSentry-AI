from fastapi import APIRouter
from models.session_model import SessionAnalysisRequest
from services.session_analyzer import analyze_sessions

router = APIRouter(
    prefix="/api/sessions",
    tags=["Session Analysis"]
)


@router.post("/analyze")
def analyze_session_events(request: SessionAnalysisRequest):
    return analyze_sessions(request.events)