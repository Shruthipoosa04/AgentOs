from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .models import ObjectiveRequest, RunResult
from .orchestrator import run_workflow, tool_registry

app = FastAPI(title="AgentOS API", version="1.0.0", description="Local multi-agent orchestration prototype")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

RUNS = {}

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "AgentOS API"}

@app.get("/api/tools")
def tools():
    return {"tools": tool_registry.list_tools(), "message": "Register approved integrations in orchestrator.py."}

@app.get("/api/runs")
def list_runs():
    return list(RUNS.values())

@app.post("/api/runs", response_model=RunResult)
def create_run(payload: ObjectiveRequest):
    result = run_workflow(payload.objective, payload.require_approval)
    RUNS[result.run_id] = result.model_dump()
    return result

@app.get("/api/runs/{run_id}", response_model=RunResult)
def get_run(run_id: str):
    if run_id not in RUNS:
        raise HTTPException(status_code=404, detail="Run not found")
    return RUNS[run_id]

@app.post("/api/runs/{run_id}/approval")
def approve_run(run_id: str, approved: bool):
    if run_id not in RUNS:
        raise HTTPException(status_code=404, detail="Run not found")
    RUNS[run_id]["approved"] = approved
    RUNS[run_id]["status"] = "completed" if approved else "rejected"
    RUNS[run_id]["approval_required"] = False
    return RUNS[run_id]

@app.post("/api/runs/{run_id}/retry", response_model=RunResult)
def retry_run(run_id: str):
    if run_id not in RUNS:
        raise HTTPException(status_code=404, detail="Run not found")
    previous = RUNS[run_id]
    result = run_workflow(previous["objective"], previous.get("approval_required", True))
    RUNS[result.run_id] = result.model_dump()
    return result
