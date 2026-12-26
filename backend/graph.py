from langgraph.graph import StateGraph,START,END
from langgraph.types import interrupt,Command
from langgraph.checkpoint.memory import InMemorySaver
from state import BlogState
from agent import get_llm,researcher_agent,writter_agent,editor_agent
from typing import Literal

MAX_REVISION=5;

def parse_review_decision(decision):
  """
    Expected input:
    {
      "action":"approve" or "revise"
      "feedback":"..."
    }
  """
  if isinstance(decision,dict):
    action=str(decision.get("action","")).strip().lower()
    feedback=str(decision.get("feedback","")).strip()
  elif isinstance(decision,str):
    text=decision.strip()
    if text.lower() in {"approve","approved","ok","yes"}:
      action="approve"
      feedback=""
    else:
      action="revise"
      feedback=text
  else:
    raise ValueError("Invalid review decision.")

  if action not in {"approve","revise"}:
    raise ValueError("Action must be either 'approve' or 'revise'.")
  if action=="revise" and not feedback:
    raise ValueError("Feedback is required when requesting a revision.")
  return action,feedback





# define node
def researcher_node(state:BlogState):
  """ Reseacher Agent generate (or revise) the reseach outline"""
  llm=get_llm();
  researcher_data=researcher_agent(
    llm=llm,
    topic=state.topic,
    audience=state.audience,
    feedback=state.research_feedback
  )
  state.research=researcher_data
  state.research_feedback=""
  state.status="research_generated"
  return state

def human_reviw_research_node(state:BlogState):
  """ Pause and ask the human to approve the reseacrch ot send the feedback"""
  decision=interrupt({
    "stage":"researcher_review",
    "research":state.research,
    "instruction":(
      "Reply with approve to continue to writing "
      "or describe what to change to send it back to researcher"
    )
  })
  action, feedback = parse_review_decision(decision)
  if action=="revise":
    state.research_feedback=feedback
    state.status="research_revision_requested"
    return state

  state.research_feedback=""
  state.status="research_approved"
  return state


def writer_node(state:BlogState):
  """ Writer Agent generate produce the full draft blog (or revise it)"""
  llm=get_llm();
  draft_data=writter_agent(
      llm=llm,
      topic=state.topic,
      audience=state.audience,
      feedback=state.draft_feedback,
      research=state.research
    )
  state.draft=draft_data
  state.draft_feedback=""
  return state

def human_reviw_draft_node(state:BlogState):
  """ Pause and ask the human to approve the draft or send the feedback"""
  decision=interrupt({
    "stage":"draft_review",
    "draft":state.draft,
    "revision_count":state.revision_count,
    "max_revisions": MAX_REVISION,
    "instruction":(
      "Reply with approve to continue to send to editor "
      "or describe what to change to send it back to writer"
    )
  })
  action,feedback=parse_review_decision(decision)
  if action=="approve":
    state.draft_feedback=""
    state.status="draft_approved"
    return state

  if state.revision_count>=MAX_REVISION:
    state.draft_feedback=""
    state.status="revision_limit_reached"
    return state

  state.draft_feedback=feedback;
  state.revision_count=state.revision_count+1
  state.status="draft_revision_requested"
  return state;

def editor_node(state:BlogState):
  llm=get_llm();
  final=editor_agent(
    llm=llm,
    topic=state.topic,
    draft=state.draft
  )
  state.final_blog=final
  state.status="completed"
  return state


# condtional edges
def route_after_research_review(state:BlogState)->Literal["research","writer"]:
  if state.research_feedback:
    return "research"
  else:
    return "writer"

def route_after_draft_review(state:BlogState)->Literal["writer","editior","revision_limit"]:

  if state.status=="revision_limit_reached":
    return "revision_limit"

  if state.draft_feedback:
    return "writer"
  else:
    return "editior"

def revision_limit_node(state:BlogState):
  state.status="revision_limit_reached"
  return state



# build and complit the graph
def build_blog_graph(checkpointer):
  builder=StateGraph(BlogState)
  # add nodes
  builder.add_node("research",researcher_node)
  builder.add_node("review_research",human_reviw_research_node)
  builder.add_node("writer",writer_node)
  builder.add_node("draft_review",human_reviw_draft_node)
  builder.add_node("editior",editor_node)
  builder.add_node("revision_limit",revision_limit_node)

  # addd edges
  builder.add_edge(START,"research")
  builder.add_edge("research","review_research")
  builder.add_conditional_edges("review_research",route_after_research_review)
  builder.add_edge("writer","draft_review")
  builder.add_conditional_edges("draft_review",route_after_draft_review)
  builder.add_edge("editior",END)
  builder.add_edge("revision_limit",END);
  graph=builder.compile(checkpointer=checkpointer)
  return graph;








