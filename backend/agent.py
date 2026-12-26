import os
from dotenv import load_dotenv
load_dotenv()
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate

def get_llm(model_name:str="openai/gpt-oss-20b",temprature:float=0.5):
  api_key=os.getenv("GROQ_API_KEY")
  if not api_key:
    raise ValueError("GROQ_API_KEY is missing. ""Add it to your backend .env file.")
  if not 0<=temprature<=2:
    raise ValueError("Temprature must be between 0 to 2")
  llm=ChatGroq(model=model_name,temperature=temprature,api_key=api_key)
  return llm

RESEARCHER_PROMPT=ChatPromptTemplate([
  {"role":"system","content":"""
    "You are a Research Agent. Given a blog topic and target audience, produce a clear, "
    "structured research outline. Include:\n"
    "1. 5-7 key points the blog should cover\n"
    "2. Important facts, stats, or examples for each point\n"
    "3. Suggested angle or hook\n"
    "Be concise. Use bullet points. Do NOT write the full blog yet."
"""},
{"role":"user","content":"Topic:{topic}, Audience:{audience} ,{revision_hint},Write the reseach outline now"}
])

# reseacher agent
def researcher_agent(llm:ChatGroq,topic:str,audience:str,feedback:str="")->str:
  revision_hint=f"The human provided this feedback on your research- please address it:{feedback}"
  if not feedback:
    revision_hint="This is your first attempt"
  chain=RESEARCHER_PROMPT|llm;
  result=chain.invoke({
    "topic":topic,
    "audience":audience,
    "revision_hint":revision_hint
  })
  return result.content

# writer agent
WRITTER_PROMPT=ChatPromptTemplate([
  {"role":"system","content":"""
   "You are a Blog Writer Agent. Using the research notes provided, write a complete, "
    "engaging blog post.\n"
    "Rules:\n"
    "- Length: 500-800 words\n"
    "- Structure: catchy title, intro hook, 3-5 sections with H2 headings, conclusion\n"
    "- Tone: clear, friendly, suited to the target audience\n"
    "- Use markdown formatting\n"
    "- Do NOT add a 'word count' line at the end"
"""},
{"role":"user","content":"""
  Topic:{topic},
  Audience:{audience},
  Research Notes:{research}
  {revision_hint}
  Write the full blog post now.
"""}
])


def writter_agent(llm:ChatGroq,topic:str,audience:str,feedback:str="",research:str="")->str:
  if not topic.strip():
    raise ValueError("Blog topic cannot be empty.")
  if not research.strip():
    raise ValueError("Research notes are required before writing the blog.")
  
  revision_hint=f"The human provided this feedback on your previous draft and asked for these changes - {feedback}.please apply thsese change during writing the blog"
  if not feedback:
    revision_hint="This is your first attempt"
  chain=WRITTER_PROMPT|llm;
  result=chain.invoke({
    "topic":topic,
    "audience":audience,
    "research":research,
    "revision_hint":revision_hint
  })
  return result.content

# Editior Agent
EDITOR_PROMPT=ChatPromptTemplate([
  {"role":"system","content":"""
    "You are an Editor Agent – the final quality gate before publishing.\n"
    "Take the draft and produce the FINAL polished version. Specifically:\n"
    "- Fix grammar, spelling, and awkward phrasing\n"
    "- Tighten wordy sentences\n"
    "- Improve flow and transitions between sections\n"
    "- Make the title and intro more compelling if needed\n"
    "- Keep the same structure and markdown formatting\n"
    "-Blog wording should look like human noa a AI and do not use any special chars and complex/fancy words \n"
    "Output only the final polished blog post – no commentary."

"""},
{"role":"user","content":"""
  Topic:{topic},
  Draft:{draft}
  Return the publishing blog post.
"""}
])


def editor_agent(llm:ChatGroq,topic:str,draft:str="")->str:
  chain=EDITOR_PROMPT|llm;
  result=chain.invoke({
    "topic":topic,
    "draft":draft
  })
  return result.content

