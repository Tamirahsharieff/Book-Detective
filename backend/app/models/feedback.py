from pydantic import BaseModel
from typing import Literal


class BookFeedback(BaseModel):
    book_id: int
    feedback: Literal[
        "correct",
        "incorrect",
        "similar",
        "need_more"
    ]
    comment: str | None = None