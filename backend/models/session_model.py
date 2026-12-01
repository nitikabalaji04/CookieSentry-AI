from pydantic import BaseModel
from typing import List, Literal, Optional
from datetime import datetime


class SessionEvent(BaseModel):
    event_id: str
    user_id: str
    session_id: Optional[str] = None
    ip_address: str
    timestamp: datetime
    event_type: Literal[
        "login_success",
        "login_failed",
        "logout",
        "resource_access"
    ]
    resource: Optional[str] = None


class SessionAnalysisRequest(BaseModel):
    events: List[SessionEvent]