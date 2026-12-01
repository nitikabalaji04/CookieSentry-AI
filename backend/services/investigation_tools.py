def inspect_cookie_risks(evidence):
    results = []

    for cookie in evidence["cookie_evidence"]:
        security = cookie["security"]

        if security["risk_level"] in ["High", "Medium"]:
            results.append({
                "cookie_name": cookie["cookie_name"],
                "domain": cookie["domain"],
                "is_session": cookie["is_session"],
                "risk_level": security["risk_level"],
                "findings": security["findings"]
            })

    return results


def inspect_session_threats(evidence):
    results = []

    for finding in evidence["session_evidence"]["findings"]:
        results.append({
            "threat": finding["type"],
            "severity": finding["severity"],
            "user_id": finding["user_id"],
            "evidence": finding["evidence"],
            "recommendation": finding["recommendation"]
        })

    return results


def inspect_privacy_risks(evidence):
    results = []

    for cookie in evidence["cookie_evidence"]:
        privacy = cookie["privacy"]

        if privacy["privacy_risk"] in [
            "High", "Medium", "Unknown"
        ]:
            results.append(privacy)

    return results


def inspect_related_signals(evidence):
    return {
        "cookie_weaknesses_present":
            evidence["high_risk_cookies"] > 0,

        "session_alerts_present":
            evidence["session_alerts"] > 0,

        "signals":
            evidence["investigation_signals"],

        "causal_relationship_confirmed": False,

        "limitation":
            "Additional evidence is required to establish "
            "a relationship between cookie weaknesses "
            "and suspicious session activity."
    }


AVAILABLE_TOOLS = {
    "inspect_cookie_risks": inspect_cookie_risks,
    "inspect_session_threats": inspect_session_threats,
    "inspect_privacy_risks": inspect_privacy_risks,
    "inspect_related_signals": inspect_related_signals
}