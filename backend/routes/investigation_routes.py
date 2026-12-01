from fastapi import APIRouter
from models.investigation_model import InvestigationRequest
from agents.investigation_agent import investigate

router = APIRouter(
    prefix="/api/investigation",
    tags=["AI Investigation"]
)


@router.post("/analyze")
def run_investigation(request: InvestigationRequest):
    return investigate(
        request.cookies,
        request.events
    )