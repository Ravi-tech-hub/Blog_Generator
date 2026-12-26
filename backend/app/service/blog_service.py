from uuid import uuid4
from fastapi import HTTPException
from langgraph.types import Command

from app.schemas.blog_schema import BlogCreateRequest,BlogReviewRequest



def normalize_stage(stage: str):
    stage_aliases = {
        "researcher_review": "research_review",
        "research_review": "research_review",
        "draft_review": "draft_review"
    }

    return stage_aliases.get(stage, stage)


def get_config(thread_id:str):
  return {
    "configurable":{
      "thread_id":thread_id
    }
  }

def get_workflow_snapsot(graph,thread_id:str):
  config=get_config(thread_id)
  snapshot=graph.get_state(config)
  if not snapshot or not snapshot.values:
    raise HTTPException(status_code=404,detail="Blog workflow not found")
  return snapshot

def get_interrupt_data(snapshot):
  """ Extract pending human-review interrupt information."""
  for task in snapshot.tasks:
    for interrupt_item in task.interrupts:
      return interrupt_item.value
  return None

def build_blog_response(graph, thread_id: str):

    snapshot = get_workflow_snapsot(graph, thread_id)
    state = snapshot.values

    interrupt_data = get_interrupt_data(snapshot)

    stage = None

    if interrupt_data:
        raw_stage = interrupt_data.get("stage")

        # Normalize stage names from older graph versions.
        stage_aliases = {
            "researcher_review": "research_review",
            "research_review": "research_review",
            "draft_review": "draft_review"
        }

        stage = stage_aliases.get(raw_stage, raw_stage)

    if stage == "research_review":
        status = "awaiting_research_review"

    elif stage == "draft_review":
        status = "awaiting_draft_review"

    else:
        status = state.get("status", "processing")

    return {
        "thread_id": thread_id,
        "status": status,
        "stage": stage,
        "research": state.get("research"),
        "draft": state.get("draft"),
        "final_blog": state.get("final_blog"),
        "revision_count": state.get("revision_count", 0),
        "message": f"Workflow status: {status}"
    }

def create_blog(graph,request:BlogCreateRequest):
  thread_id=str(uuid4())
  config=get_config(thread_id)
  graph.invoke({"topic":request.topic.strip(),"audience":request.audience.strip()},config=config)
  return build_blog_response(graph, thread_id)

def review_blog(graph,thread_id:str,expected_stage: str,request:BlogReviewRequest):
  snapshot=get_workflow_snapsot(graph,thread_id)
  interrupt_data=get_interrupt_data(snapshot)
  if not interrupt_data:
    raise HTTPException(
      status_code=409,
      detail="This workflow is not waiting for a review."
    )
  actual_stage=normalize_stage(interrupt_data.get("stage"))
  expected_stage = normalize_stage(expected_stage)
  if actual_stage!=expected_stage:
    raise HTTPException(
      status_code=409,
      detail="This workflow is waiting at a different review stage."
    )
  if request.action=="revise" and not request.feedback.strip():
    raise HTTPException(status_code=422,detail="Feedback is required for revision.")
  config = get_config(thread_id)
  graph.invoke(Command(resume={"action":request.action,"feedback":request.feedback.strip() if request.feedback else ""}),config=config)
  return build_blog_response(graph,thread_id)


    
