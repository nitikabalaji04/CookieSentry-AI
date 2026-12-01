from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.cookie_routes import router as cookie_router
from routes.session_routes import router as session_router
from routes.investigation_routes import router as investigation_router

app = FastAPI(
    title="CookieSentry AI",
    description="AI-powered Cybersecurity Monitoring Agent",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://cookie-sentry-ai.vercel.app"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "project": "CookieSentry AI",
        "message": "Backend is running successfully"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CookieSentry AI Backend"
    }

app.include_router(cookie_router)
app.include_router(session_router)
app.include_router(investigation_router)