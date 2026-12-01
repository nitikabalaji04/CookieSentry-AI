from services.cookie_analyzer import analyze_cookie
from services.privacy_analyzer import analyze_privacy
from services.session_analyzer import analyze_sessions


def collect_evidence(cookies, events):
    cookie_results = []

    for cookie in cookies:
        security = analyze_cookie(cookie)
        privacy = analyze_privacy(cookie)

        cookie_results.append({
            "cookie_name": cookie.name,
            "domain": cookie.domain,
            "is_session": cookie.is_session,
            "security": security,
            "privacy": privacy
        })

    session_results = analyze_sessions(events)

    high_risk_cookies = [
        cookie for cookie in cookie_results
        if cookie["security"]["risk_level"] == "High"
    ]

    high_privacy_risk = [
        cookie for cookie in cookie_results
        if cookie["privacy"]["privacy_risk"] == "High"
    ]

    investigation_signals = []

    if high_risk_cookies:
        investigation_signals.append(
            "High-risk cookie configurations detected."
        )

    if high_privacy_risk:
        investigation_signals.append(
            "Potential cookie privacy concerns detected."
        )

    if session_results["total_alerts"] > 0:
        investigation_signals.append(
            "Suspicious session activity detected."
        )

    if high_risk_cookies and session_results["total_alerts"] > 0:
        investigation_signals.append(
            "Cookie weaknesses and suspicious session activity "
            "coexist. Further investigation is required to "
            "establish whether they are related."
        )

    return {
        "total_cookies": len(cookies),
        "total_events": len(events),
        "high_risk_cookies": len(high_risk_cookies),
        "high_privacy_risk_cookies": len(high_privacy_risk),
        "session_alerts": session_results["total_alerts"],
        "cookie_evidence": cookie_results,
        "session_evidence": session_results,
        "investigation_signals": investigation_signals
    }