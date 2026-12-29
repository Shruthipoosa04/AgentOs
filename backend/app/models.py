from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class ObjectiveRequest(BaseModel):
    objective: str = Field(min_length=8, max_length=2000)
    require_approval: bool = True

class Task(BaseModel):
    id: str
    title: str
    description: str
    status: str = "pending"

class AgentEvent(BaseModel):
    agent: str
    status: str
    message: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")

class RunResult(BaseModel):
    run_id: str
    objective: str
    status: str
    plan: List[Task]
    research_summary: str
    execution_summary: str
    validation: str
    events: List[AgentEvent]
    approval_required: bool = False
    approved: Optional[bool] = None
