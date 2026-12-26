from fastapi import APIRouter, Request

from app.schemas.blog_schema import (
    BlogCreateRequest,
    BlogReviewRequest,
    BlogResponse
)

from app.service.blog_service import (
    create_blog,
    build_blog_response,
    review_blog
)


router = APIRouter(
    prefix="/api/blogs",
    tags=["Blog Generator"]
)


@router.post(
    "",
    response_model=BlogResponse,
    status_code=201
)
def generate_blog(
    request: BlogCreateRequest,
    app_request: Request
):

    graph = app_request.app.state.graph

    return create_blog(graph, request)


@router.get(
    "/{thread_id}",
    response_model=BlogResponse
)
def get_blog(
    thread_id: str,
    app_request: Request
):

    graph = app_request.app.state.graph

    return build_blog_response(
        graph,
        thread_id
    )


@router.post(
    "/{thread_id}/review/research",
    response_model=BlogResponse
)
def review_research(
    thread_id: str,
    request: BlogReviewRequest,
    app_request: Request
):

    graph = app_request.app.state.graph

    return review_blog(
        graph=graph,
        thread_id=thread_id,
        expected_stage="research_review",
        request=request
    )


@router.post(
    "/{thread_id}/review/draft",
    response_model=BlogResponse
)
def review_draft(
    thread_id: str,
    request: BlogReviewRequest,
    app_request: Request
):

    graph = app_request.app.state.graph

    return review_blog(
        graph=graph,
        thread_id=thread_id,
        expected_stage="draft_review",
        request=request
    )