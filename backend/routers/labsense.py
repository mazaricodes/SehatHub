from fastapi import APIRouter, UploadFile, File, Form
from models.schemas import LabSenseResponse
from services.llm_manager import LLMManager
from services.session_store import log_entry

router = APIRouter()

@router.post("/", response_model=LabSenseResponse)
async def process_lab_report(file: UploadFile = File(...), is_offline: bool = Form(...), mock: bool = Form(False), session_id: str = Form("")):
    from fastapi import HTTPException
    
    if file.content_type not in ["image/jpeg", "image/png", "image/webp", "application/pdf"]:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG, WEBP or PDF under 8MB")
        
    contents = await file.read()
    
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")
    if len(contents) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG, WEBP or PDF under 8MB")
        
    result = LLMManager.process_labsense(contents, file.content_type, is_offline, mock)
    if not mock and not result.get("degraded") and session_id:
        log_entry(session_id, "labsense", result)
    return LabSenseResponse(**result)
