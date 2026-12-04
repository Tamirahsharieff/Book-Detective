from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import SessionLocal
from backend.app.models.feedback import BookFeedback
from backend.app.models.feedback_db import FeedbackDB
from backend.app.models.book_db import BookDB

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/")
def submit_feedback(
    feedback_data: BookFeedback,
    db: Session = Depends(get_db)
):
    book = db.query(BookDB).filter(
        BookDB.id == feedback_data.book_id
    ).first()

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    new_feedback = FeedbackDB(
        book_id=feedback_data.book_id,
        feedback=feedback_data.feedback,
        comment=feedback_data.comment
    )

    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)

    return {
        "message": "Feedback submitted successfully!",
        "feedback_id": new_feedback.id,
        "book_id": new_feedback.book_id,
        "feedback": new_feedback.feedback
    }