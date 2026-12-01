from fastapi import APIRouter
from models.cookie_model import CookieAnalysisRequest
from services.cookie_analyzer import analyze_cookie
from services.privacy_analyzer import analyze_privacy
from fastapi import Request
from services.rate_limiter import limiter

router = APIRouter(prefix="/api/cookies", tags=["Cookie Analysis"])


@router.post("/analyze")
@limiter.limit("30/minute")
def analyze_cookies(request: Request, payload: CookieAnalysisRequest):
    results = []

    for cookie in payload.cookies:
        security = analyze_cookie(cookie)
        privacy = analyze_privacy(cookie)

        results.append({
            "cookie_name": cookie.name,
            "domain": cookie.domain,
            "security": security,
            "privacy": privacy
        })

    return {
        "total_cookies": len(results),
        "high_risk": sum(
            r["security"]["risk_level"] == "High" for r in results
        ),
        "medium_risk": sum(
            r["security"]["risk_level"] == "Medium" for r in results
        ),
        "low_risk": sum(
            r["security"]["risk_level"] == "Low" for r in results
        ),
        "results": results
    }