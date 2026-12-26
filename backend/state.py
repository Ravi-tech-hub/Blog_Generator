from pydantic import BaseModel,Field

class BlogState(BaseModel):
  # user input
  topic:str=""
  audience:str="General reader"

  # researcher output
  research:str=""
  research_feedback:str=""

  # writer output
  draft:str=""
  draft_feedback:str=""

  # Editor output
  final_blog:str=""

  # Metadeta
  revision_count:int=Field(default=0,ge=0)
  status:str="Started"