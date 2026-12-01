# 🛡️ CookieSentry AI

### Agentic AI-Powered Cybersecurity Monitoring System

CookieSentry AI is an intelligent cybersecurity monitoring platform designed to identify insecure cookie configurations, privacy risks and suspicious session activities through automated security analysis and Agentic AI investigations.

The system combines rule-based threat detection with AI-driven decision-making to investigate security signals and generate actionable recommendations.

## ✨ Key Features

- **Security Observatory:** Interactive cybersecurity monitoring dashboard.
- **Cookie Security Analyzer:** Identifies insecure cookie configurations, including missing Secure, HttpOnly and SameSite protections.
- **Privacy Risk Analyzer:** Categorizes cookies based on their declared purpose and evaluates potential privacy concerns.
- **Session Investigator:** Detects repeated failed logins, suspicious successful logins and unusual session activity.
- **Agentic AI Investigation:** Dynamically selects and executes investigation tools based on available security evidence.
- **Intelligent Recommendations:** Generates security reports and remediation suggestions using Gemini AI.
- **Report Export:** Supports PDF and JSON investigation reports.
- **Fallback Mechanism:** Provides rule-based analysis when the AI service is unavailable.

## 🤖 Agentic AI Workflow

```mermaid
flowchart TD
    A[Cookie Metadata and Session Logs] --> B[Evidence Collection]
    B --> C[AI Decision Engine]
    C --> D[Dynamic Tool Selection]
    D --> E[Cookie Security Inspection]
    D --> F[Session Threat Inspection]
    D --> G[Privacy Risk Inspection]
    D --> H[Related Signal Inspection]
    E --> I[Investigation Agent]
    F --> I
    G --> I
    H --> I
    I --> J[Security Report]
    J --> K[Recommendations and Export]
```

Unlike a conventional chatbot, CookieSentry AI uses an investigation agent that selects relevant tools, executes them, evaluates security evidence and generates an investigation report.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[React Frontend] <-->|REST API| B[FastAPI Backend]
    B --> C[Cookie Analyzer]
    B --> D[Privacy Analyzer]
    B --> E[Session Analyzer]
    C --> F[Evidence Collector]
    D --> F
    E --> F
    F --> G[Agentic AI Engine]
    G <-->|AI Inference| H[Google Gemini]
    G --> I[Investigation Report]
    I --> A
```

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| UI and Animations | CSS, Framer Motion, Lucide React |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Data Validation | Pydantic |
| AI Model | Google Gemini |
| Agentic AI | Custom decision engine and investigation tools |
| PDF Generation | jsPDF, jsPDF-AutoTable |
| Version Control | Git and GitHub |

## 📂 Project Structure

```
CookieSentry-AI/
├── backend/
│   ├── agents/
│   ├── services/
│   ├── models/
│   ├── routes/
│   ├── data/
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## 🚀 Installation and Setup

### Prerequisites

- Python 3
- Node.js and npm
- Git
- Gemini API key

### Clone the Repository

```bash
git clone https://github.com/nitikabalaji04/CookieSentry-AI.git
cd CookieSentry-AI
```

### Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Add your Gemini API key to the `.env` file.

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Backend health check |
| POST | /api/cookies/analyze | Cookie security and privacy analysis |
| POST | /api/sessions/analyze | Session threat detection |
| POST | /api/investigation/analyze | Agentic AI investigation |

## 🔐 Security and Privacy

- API keys are stored in local environment variables.
- Sensitive environment files are excluded from version control.
- The prototype uses simulated session logs and cookie metadata.
- Real authentication tokens and cookie values are not required.
- Suspicious activity is treated as a security signal rather than confirmed compromise.
- Remediation recommendations require human review.

## 📈 Future Enhancements

- Browser extension for authorized cookie monitoring.
- Real-time security event ingestion.
- Persistent investigation history.
- Advanced anomaly detection using machine learning.
- Security notifications and alerts.
- Role-based access control.
- Cloud deployment.

## 👩‍💻 Contributors

| Contributor | Role |
|---|---|
| [Nitika R](https://github.com/nitikabalaji04) | Backend Development, Agentic AI and API Integration |
| [Moulika](https://github.com/moulika14) | Frontend Development and UI/UX Design |

## 🎓 Academic Project

**Domain:** Agentic AI and Cybersecurity

**Topic:** AI Cybersecurity Monitoring Agent

CookieSentry AI was developed as an academic project to demonstrate the application of Agentic AI in cybersecurity monitoring, privacy analysis and intelligent threat investigation.

## ⚠️ Disclaimer

This project is an educational cybersecurity prototype intended for authorized security analysis and demonstration purposes. It does not provide continuous live monitoring or guarantee the detection of all cybersecurity threats.

---

**CookieSentry AI — Intelligent Investigation. Safer Sessions. Smarter Security.**