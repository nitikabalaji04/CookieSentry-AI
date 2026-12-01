from models.cookie_model import CookieData


def analyze_cookie(cookie: CookieData):
    findings = []

    # Check Secure attribute
    if not cookie.secure:
        findings.append({
            "issue": "Missing Secure attribute",
            "severity": "High" if cookie.is_session else "Medium",
            "description": "Cookie may be transmitted over insecure HTTP.",
            "recommendation": "Enable the Secure attribute."
        })

    # Check HttpOnly attribute for session cookies
    if cookie.is_session and not cookie.http_only:
        findings.append({
            "issue": "Missing HttpOnly attribute",
            "severity": "High",
            "description": "Session cookie can be accessed by JavaScript.",
            "recommendation": "Enable the HttpOnly attribute."
        })

    # Check SameSite attribute
    if cookie.same_site is None:
        findings.append({
            "issue": "SameSite not explicitly configured",
            "severity": "Medium",
            "description": "Cross-site cookie behavior depends on browser defaults.",
            "recommendation": "Configure SameSite as Lax or Strict where appropriate."
        })

    elif cookie.same_site == "None":
        if not cookie.secure:
            findings.append({
                "issue": "Invalid SameSite configuration",
                "severity": "High",
                "description": "SameSite=None requires the Secure attribute.",
                "recommendation": "Enable Secure or change the SameSite policy."
            })
        elif cookie.is_session:
            findings.append({
                "issue": "Cross-site session cookie",
                "severity": "Medium",
                "description": "Session cookie permits cross-site transmission.",
                "recommendation": "Review CSRF protection and cross-site requirements."
            })

    # Determine overall risk
    severities = [item["severity"] for item in findings]

    if "High" in severities:
        risk_level = "High"
    elif "Medium" in severities:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return {
        "cookie_name": cookie.name,
        "domain": cookie.domain,
        "risk_level": risk_level,
        "total_issues": len(findings),
        "findings": findings
    }