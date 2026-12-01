from datetime import timedelta, timezone


def analyze_sessions(events):
    findings = []
    failed_attempts = {}
    session_activity = {}

    def event_time(event):
        timestamp = event.timestamp
        if timestamp.tzinfo is None:
            timestamp = timestamp.replace(tzinfo=timezone.utc)
        return timestamp

    events = sorted(events, key=event_time)

    for event in events:
        user = event.user_id
        current_time = event_time(event)

        # Keep failed attempts within the last 5 minutes
        attempts = failed_attempts.get(user, [])
        attempts = [
            e for e in attempts
            if current_time - event_time(e) <= timedelta(minutes=5)
        ]
        failed_attempts[user] = attempts

        # Rule 1: Repeated failed logins
        if event.event_type == "login_failed":
            attempts.append(event)

            if len(attempts) == 5:
                findings.append({
                    "type": "Repeated Failed Logins",
                    "severity": "High",
                    "user_id": user,
                    "description": "Five failed login attempts within five minutes.",
                    "evidence": [e.event_id for e in attempts],
                    "recommendation": "Review login activity and apply rate limiting."
                })

        # Rule 2: Successful login after repeated failures
        elif event.event_type == "login_success":
            if len(attempts) >= 5:
                findings.append({
                    "type": "Suspicious Successful Login",
                    "severity": "High",
                    "user_id": user,
                    "description": "Successful login after repeated failed attempts.",
                    "evidence": [
                        e.event_id for e in attempts
                    ] + [event.event_id],
                    "recommendation": "Verify the user's identity and review the session."
                })

            failed_attempts[user] = []

        # Rule 3: Unusual session IP change
        if event.session_id:
            session = event.session_id
            previous = session_activity.get(session)

            if previous:
                time_difference = (
                    current_time - event_time(previous)
                )

                if (
                    previous.ip_address != event.ip_address
                    and time_difference <= timedelta(minutes=5)
                ):
                    findings.append({
                        "type": "Unusual Session Activity",
                        "severity": "High",
                        "user_id": user,
                        "description": "Same session observed from different IP addresses within five minutes.",
                        "evidence": [
                            previous.event_id,
                            event.event_id
                        ],
                        "recommendation": "Investigate the session and revoke it if compromise is confirmed."
                    })

            if event.event_type == "logout":
                session_activity.pop(session, None)
            else:
                session_activity[session] = event

    return {
        "total_events": len(events),
        "total_alerts": len(findings),
        "high_risk_alerts": sum(
            f["severity"] == "High" for f in findings
        ),
        "risk_level": "High" if findings else "Low",
        "findings": findings
    }