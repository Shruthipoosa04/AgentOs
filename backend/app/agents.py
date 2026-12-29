import os
import json
from .models import Task

def _clean_objective(text: str) -> str:
    return " ".join(text.strip().split())

def plan_objective(objective: str):
    """Create a small actionable plan; Gemini is optional."""
    objective = _clean_objective(objective)
    api_key = os.getenv("GEMINI_API_KEY")
    if api_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-1.5-flash")
            prompt = (
                "Break this objective into 3 to 5 practical tasks. "
                "Return ONLY a JSON array of objects with title and description. "
                f"Objective: {objective}"
            )
            response = model.generate_content(prompt)
            raw = response.text.strip().replace("```json", "").replace("```", "")
            data = json.loads(raw)
            tasks = [
                Task(id=f"T{i+1}", title=item["title"], description=item["description"])
                for i, item in enumerate(data[:5])
            ]
            if tasks:
                return tasks, "Gemini generated the plan."
        except Exception:
            pass

    # Predictable demo plan; objective is carried into the task descriptions.
    verbs = [
        ("Clarify the objective", "Identify the expected outcome, scope, and success criteria."),
        ("Gather relevant context", "List the information, resources, and constraints needed."),
        ("Prepare an execution approach", "Convert the requirements into a practical sequence of actions."),
        ("Produce the deliverable", "Create the main output and keep the work organized."),
        ("Validate the result", "Check the output against the objective and note remaining gaps."),
    ]
    tasks = [
        Task(id=f"T{i+1}", title=title, description=f"{desc} Objective: {objective}")
        for i, (title, desc) in enumerate(verbs)
    ]
    return tasks, "Demo planner generated a structured five-step plan."

def research_objective(objective: str, tasks):
    topics = [t.title.lower() for t in tasks]
    return (
        f"Research brief for: {objective}\n"
        f"Work areas identified: {', '.join(topics)}.\n"
        "No external browsing is performed in demo mode. Add approved research tools "
        "to the tool registry to retrieve live information."
    )

def execute_tasks(tasks):
    outputs = []
    for task in tasks:
        outputs.append(f"{task.title}: prepared an execution checklist based on the task description.")
        task.status = "completed"
    return "\n".join(outputs)

def validate_result(objective: str, tasks, execution_summary: str):
    completed = sum(1 for t in tasks if t.status == "completed")
    if completed == len(tasks) and objective.strip() and execution_summary.strip():
        return f"PASS — {completed}/{len(tasks)} tasks completed in the local demo workflow. Human review is still recommended."
    return f"NEEDS REVIEW — {completed}/{len(tasks)} tasks completed. Review the execution trace."
