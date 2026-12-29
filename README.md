# AgentOS — Autonomous Multi-Agent Execution Platform

AgentOS turns a natural-language objective into a plan, runs specialized agents, validates the result, and records an execution trace.

## Features
- React + Vite dashboard
- FastAPI backend
- Planner, Research, Execution, and Validation agent workflow
- Demo mode works without API keys
- Optional Gemini-powered planning (set `GEMINI_API_KEY`)
- Run history, agent status, logs, retry, and human approval checkpoint
- Simple MCP-ready tool registry abstraction

## Requirements
- Node.js 18+
- Python 3.10+

## Run locally

### 1. Start the backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Backend: http://localhost:8000  
API docs: http://localhost:8000/docs

### 2. Start the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Optional Gemini integration
Set an environment variable before starting the backend:
```bash
# Windows PowerShell
$env:GEMINI_API_KEY="your-key"
# macOS/Linux
export GEMINI_API_KEY="your-key"
```
Install optional dependency:
```bash
pip install google-generativeai
```
If Gemini is unavailable or no key is configured, AgentOS automatically uses its deterministic demo planner.

## Workflow
1. Enter an objective and submit.
2. Planner Agent creates a structured task plan.
3. Research Agent prepares context.
4. Execution Agent produces a result for each task.
5. Validation Agent checks completeness and flags issues.
6. Review the execution trace and retry a run if needed.

## Project structure
```text
AgentOS/
├── backend/
│   ├── app/
│   │   ├── agents.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── orchestrator.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
└── README.md
```

## Notes
- The included agents are a functional local prototype with deterministic demo behavior. They do not claim to perform arbitrary actions on your computer or the internet.
- External tools can be added through the `ToolRegistry` in `backend/app/orchestrator.py`. Add authentication and explicit approval before enabling tools that modify external systems.
- Never commit API keys. Use environment variables.
