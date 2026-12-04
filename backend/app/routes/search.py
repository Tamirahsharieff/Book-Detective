from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.models.search import BookSearchRequest
from backend.app.database import SessionLocal
from backend.app.services.search_service import search_books

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/preview")
def preview_search(request: BookSearchRequest):
    return {
        "message": "Search request received successfully!",
        "total_clues": len(request.clues),
        "max_results": request.max_results,
        "clues": request.model_dump()["clues"]
    }


@router.post("/results")
def find_books(
    request: BookSearchRequest,
    db: Session = Depends(get_db)
):
    results = search_books(
        db=db,
        clues=request.clues,
        max_results=request.max_results
    )

    return {
        "message": "Book search completed successfully!",
        "total_clues": len(request.clues),
        "results": results
    }


@router.post("/refine")
def refine_search(
    request: BookSearchRequest,
    db: Session = Depends(get_db)
):
    results = search_books(
        db=db,
        clues=request.clues,
        max_results=request.max_results
    )

    return {
        "message": "Search refined successfully!",
        "total_clues": len(request.clues),
        "results": results
    }