from fastapi import APIRouter
from models.schemas import ChatbotRequest, ChatbotResponse
from services.llm_manager import LLMManager
from services.session_store import get_session_context_text

router = APIRouter()

@router.post("/", response_model=ChatbotResponse)
async def process_chatbot(request: ChatbotRequest):
    context = get_session_context_text(request.session_id)
    result = LLMManager.process_chatbot(request.message, context, request.is_offline, request.mock)
    return ChatbotResponse(**result)
