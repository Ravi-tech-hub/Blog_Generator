from pydantic import BaseModel,Field
from typing import Literal,Optional

class BlogCreateRequest(BaseModel):
  topic:str=Field(...,min_length=5,max_length=300)
  audience:str=Field(default="General Reader" ,min_length=2,max_length=200)

class BlogReviewRequest(BaseModel):
  action: Literal["approve", "revise"]
  feedback:Optional[str]=Field(default="",max_length=2000)

class BlogResponse(BaseModel):
  thread_id:str
  status:str
  stage: Optional[str] = None
  research: Optional[str] = None
  draft: Optional[str] = None
  final_blog: Optional[str] = None
  revision_count: int = 0
  message: str