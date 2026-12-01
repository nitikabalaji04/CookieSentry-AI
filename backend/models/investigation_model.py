from pydantic import BaseModel
from typing import List
from models.cookie_model import CookieData
from models.session_model import SessionEvent


class InvestigationRequest(BaseModel):
    cookies: List[CookieData]
    events: List[SessionEvent]