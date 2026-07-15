from fastapi import APIRouter, Body
from services import session_store
from typing import Optional

router = APIRouter()

@router.get("/summary")
async def get_summary(session_id: str):
    return session_store.get_summary(session_id)

@router.post("/end")
async def end_session(session_id: str = Body(..., embed=True)):
    session_store.end_session(session_id)
    return {"status": "success"}
