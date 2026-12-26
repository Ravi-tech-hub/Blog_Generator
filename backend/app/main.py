from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.blog_routes import router as blog_router

from database import get_checkpointer
from graph import build_blog_graph


@asynccontextmanager
async def lifespan(app: FastAPI):

    with get_checkpointer() as checkpointer:

        graph = build_blog_graph(checkpointer)

        app.state.graph = graph

        yield


app = FastAPI(
    title="Blog Generator API",
    description="AI-powered blog generation using LangGraph and human review.",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(blog_router)


@app.get("/")
def root():

    return {
        "message": "Blog Generator API is running",
        "status": "healthy"
    }


@app.get("/health")
def health():

    return {
        "status": "ok"
    }