from fastapi import APIRouter
from models.schemas import TriageRequest, TriageResponse
from services.llm_manager import LLMManager
from services.session_store import log_entry

router = APIRouter()

@router.post("/", response_model=TriageResponse)
async def analyze_symptoms(request: TriageRequest):
    from fastapi import HTTPException
    
    symptoms_text = request.symptoms.strip()
    if len(symptoms_text) < 3:
        raise HTTPException(status_code=400, detail="Symptoms text is too short. Please provide more details.")
        
    result = LLMManager.process_triage(symptoms_text, request.is_offline, request.mock)
    if not request.mock and not result.get("degraded") and request.session_id:
        log_entry(request.session_id, "triage", result)
    return TriageResponse(**result)
