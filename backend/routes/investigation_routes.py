from fastapi import APIRouter, Request
from models.investigation_model import InvestigationRequest
from agents.investigation_agent import investigate
from services.rate_limiter import limiter

router = APIRouter(
    prefix="/api/investigation",
    tags=["AI Investigation"]
)

@router.post("/analyze")
@limiter.limit("5/minute")
@limiter.limit("20/hour", key_func=lambda: "global_ai")
@limiter.limit("50/day", key_func=lambda: "global_ai")
def run_investigation(
    request: Request,
    payload: InvestigationRequest
):
    return investigate(payload.cookies, payload.events)