from fastapi import APIRouter, UploadFile, File, Form
from models.schemas import MediScanResponse
from services.llm_manager import LLMManager
from services.session_store import log_entry

router = APIRouter()

@router.post("/", response_model=MediScanResponse)
async def process_prescription(file: UploadFile = File(...), is_offline: bool = Form(...), mock: bool = Form(False), session_id: str = Form("")):
    from fastapi import HTTPException
    
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG, or WEBP under 8MB")
        
    contents = await file.read()
    
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")
    if len(contents) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG, or WEBP under 8MB")
        
    result = LLMManager.process_mediscan(contents, file.content_type, is_offline, mock)
    if not mock and not result.get("degraded") and session_id:
        log_entry(session_id, "mediscan", result)
    return MediScanResponse(**result)
