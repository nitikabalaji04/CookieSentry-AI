from pydantic import BaseModel
from typing import Optional, List, Literal


class CookieData(BaseModel):
    name: str
    domain: str
    secure: bool
    http_only: bool
    same_site: Optional[Literal["Strict", "Lax", "None"]] = None
    purpose: Optional[str] = None
    is_session: bool = False


class CookieAnalysisRequest(BaseModel):
    cookies: List[CookieData]