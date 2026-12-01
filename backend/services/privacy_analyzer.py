from models.cookie_model import CookieData


def analyze_privacy(cookie: CookieData):
    purpose = (cookie.purpose or "").strip().lower()

    if purpose in ["authentication", "security", "essential"]:
        category = "Essential"
        privacy_risk = "Low"
        description = "Supports essential website functionality."
        recommendation = "Retain only as long as necessary."

    elif purpose in ["analytics", "statistics"]:
        category = "Analytics"
        privacy_risk = "Medium"
        description = "May collect information about user behaviour."
        recommendation = "Review consent and data collection practices."

    elif purpose in ["advertising", "marketing", "tracking"]:
        category = "Advertising"
        privacy_risk = "High"
        description = "May track users for advertising or profiling."
        recommendation = "Review consent and provide opt-out controls."

    elif purpose in ["preferences", "personalization"]:
        category = "Preference"
        privacy_risk = "Low"
        description = "Stores user preferences and settings."
        recommendation = "Avoid storing unnecessary personal information."

    else:
        category = "Unknown"
        privacy_risk = "Unknown"
        description = "Insufficient information to determine cookie purpose."
        recommendation = "Investigate the cookie's actual purpose."

    return {
        "cookie_name": cookie.name,
        "domain": cookie.domain,
        "category": category,
        "privacy_risk": privacy_risk,
        "description": description,
        "recommendation": recommendation
    }