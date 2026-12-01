import json

from services.ai_service import generate_ai_response
from services.investigation_tools import AVAILABLE_TOOLS


def select_tools(evidence):

    summary = {
        "total_cookies": evidence["total_cookies"],
        "total_events": evidence["total_events"],
        "high_risk_cookies": evidence["high_risk_cookies"],
        "high_privacy_risk_cookies":
            evidence["high_privacy_risk_cookies"],
        "session_alerts": evidence["session_alerts"],
        "signals": evidence["investigation_signals"]
    }

    prompt = f"""
    You are the decision-making component of
    CookieSentry AI.

    Analyze this investigation summary:

    {json.dumps(summary, indent=2)}

    Available investigation tools:

    1. inspect_cookie_risks
       Examines insecure cookie configurations.

    2. inspect_session_threats
       Investigates suspicious session activity.

    3. inspect_privacy_risks
       Examines cookie privacy concerns.

    4. inspect_related_signals
       Examines potentially related security signals.

    Select the tools necessary for this investigation.

    Return ONLY a JSON array containing the selected
    tool names. Do not include explanations or Markdown.

    Select only tools from the available list.
    """

    try:
        response = generate_ai_response(prompt)

        response = response.strip()
        response = response.replace("```json", "")
        response = response.replace("```", "").strip()

        selected = json.loads(response)

        if not isinstance(selected, list):
            raise ValueError("Invalid tool selection")

        valid_tools = list(dict.fromkeys(
            tool for tool in selected
            if isinstance(tool, str)
            and tool in AVAILABLE_TOOLS
        ))

        if not valid_tools:
            raise ValueError("No valid tools selected")

        return {
            "decision_mode": "AI-selected",
            "selected_tools": valid_tools
        }

    except Exception:
        return {
            "decision_mode": "Rule-based fallback",
            "selected_tools": list(AVAILABLE_TOOLS.keys())
        }


def execute_tools(selected_tools, evidence):

    results = {}
    execution_log = []

    for tool_name in selected_tools:

        if tool_name not in AVAILABLE_TOOLS:
            continue

        try:
            tool = AVAILABLE_TOOLS[tool_name]

            results[tool_name] = tool(evidence)

            execution_log.append({
                "tool": tool_name,
                "status": "completed"
            })

        except Exception:
            execution_log.append({
                "tool": tool_name,
                "status": "failed"
            })

    return {
        "tool_results": results,
        "execution_log": execution_log
    }