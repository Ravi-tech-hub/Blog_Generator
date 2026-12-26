from langgraph.graph import StateGraph,START,END
from langgraph.types import interrupt,Command
from langgraph.checkpoint.memory import InMemorySaver
from state import BlogState
from agent import get_llm,researcher_agent,writter_agent,editor_agent
from typing import Literal

MAX_REVISION=5;
# define node
def researcher_node(state:BlogState):
  """ Reseacher Agent generate (or revise) the reseach outline"""
  llm=get_llm();
  feedback=state.research_feedback
  researcher_data=researcher_agent(
    llm=llm,
    topic=state.topic,
    audience=state.audience,
    feedback=feedback
  )
  state.research=researcher_data
  state.research_feedback=""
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
  if isinstance(decision,dict):
    action=decision.get("action","approve")
    feedback=decision.get("feedback","")
  else:
    text=str(decision);
    action="approve" if text.lower() in ["approve","approved","ok","yes","process",""] else "revise"
    feedback="" if action=="approve" else text

  state.research_feedback=feedback;
  return state;

def writer_node(state:BlogState):
  """ Writer Agent generate produce the full draft blog (or revise it)"""
  llm=get_llm();
  feedback=state.draft_feedback
  draft_data=writter_agent(
      llm=llm,
      topic=state.topic,
      audience=state.audience,
      feedback=feedback
    )
  state.draft=draft_data
  state.draft_feedback=""
  return state

def human_reviw_draft_node(state:BlogState):
  """ Pause and ask the human to approve the draft or send the feedback"""
  decision=interrupt({
    "stage":"draft_review",
    "draft":state.draft,
    "instruction":(
      "Reply with approve to continue to send the editor "
      "or describe what to change to send it back to writer"
    )
  })
  if isinstance(decision,dict):
    action=decision.get("action","approve")
    feedback=decision.get("feedback","")
  else:
    text=str(decision);
    action="approve" if text.lower() in ["approve","approved","ok","yes","process",""] else "revise"
    feedback="" if action=="approve" else text

  state.draft_feedback=feedback;
  return state;

def editor_node(state:BlogState):
  llm=get_llm();
  final=editor_agent(
    llm=llm,
    topic=state.topic,
    draft=state.draft
  )
  state.final_blog=final
  return state


# condtional edges
def route_after_research_review(state:BlogState)->Literal["research","writter"]:
  if state.research_feedback:
    return "research"
  else:
    return "writter"

def route_after_draft_review(state:BlogState)->Literal["writter","editior"]:
  if state.draft_feedback and state.revision_count<MAX_REVISION:
    return "writter"
  else:
    return "editior"


# build and complit the graph
def build_blog_graph():
  builder=StateGraph(BlogState)
  # add nodes
  builder.add_node("research",researcher_node)
  builder.add_node("review_research",human_reviw_research_node)
  builder.add_node("writter",writer_node)
  builder.add_node("draft_review",human_reviw_draft_node)
  builder.add_node("editior",editor_node)

  # addd edges
  builder.add_edge(START,"research")
  builder.add_edge("research","review_research")
  builder.add_conditional_edges("review_research",route_after_research_review)
  builder.add_edge("writter","draft_review")
  builder.add_conditional_edges("draft_review",route_after_draft_review)
  builder.add_edge("editior",END)
  graph=builder.compile(checkpointer=InMemorySaver())
  return graph;








