from uuid import uuid4
from .agents import plan_objective, research_objective, execute_tasks, validate_result
from .models import AgentEvent, RunResult

class ToolRegistry:
    """MCP-ready seam: register approved tools here before exposing them to agents."""
    def __init__(self):
        self._tools = {}

    def register(self, name, handler, description=""):
        self._tools[name] = {"handler": handler, "description": description}

    def list_tools(self):
        return [{"name": name, "description": item["description"]} for name, item in self._tools.items()]

tool_registry = ToolRegistry()

def run_workflow(objective: str, require_approval: bool = True):
    run_id = str(uuid4())[:8]
    events = []
    def log(agent, status, message):
        events.append(AgentEvent(agent=agent, status=status, message=message))

    log("Planner Agent", "running", "Breaking the objective into actionable tasks.")
    tasks, planner_note = plan_objective(objective)
    log("Planner Agent", "completed", planner_note)

    log("Research Agent", "running", "Preparing context and identifying work areas.")
    research = research_objective(objective, tasks)
    log("Research Agent", "completed", "Research brief prepared. Live web research is not enabled in demo mode.")

    log("Execution Agent", "running", "Processing the planned tasks.")
    execution = execute_tasks(tasks)
    log("Execution Agent", "completed", "Execution checklist generated for every task.")

    log("Validation Agent", "running", "Checking task completion and output consistency.")
    validation = validate_result(objective, tasks, execution)
    log("Validation Agent", "completed", validation)

    return RunResult(
        run_id=run_id,
        objective=objective,
        status="awaiting_approval" if require_approval else "completed",
        plan=tasks,
        research_summary=research,
        execution_summary=execution,
        validation=validation,
        events=events,
        approval_required=require_approval,
        approved=None if require_approval else True,
    )
