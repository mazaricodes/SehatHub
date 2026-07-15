from pydantic import BaseModel
from typing import List, Optional, Literal

# Triage Schemas
class TriageRequest(BaseModel):
    symptoms: str
    is_offline: bool = False
    mock: bool = False
    session_id: str = ""

class TriageResponse(BaseModel):
    urgency: Literal["High", "Medium", "Low"]
    urgency_urdu: str
    urgency_roman_urdu: str
    action_steps: List[str]
    action_steps_urdu: List[str]
    action_steps_roman_urdu: List[str]
    degraded: Optional[bool] = False

# MediScan Schemas
class MedicineDetail(BaseModel):
    medicine_name: str
    dosage: str
    timing: str
    instructions: str
    purpose_urdu: str
    purpose_roman_urdu: str = ""

class MediScanResponse(BaseModel):
    medicines: List[MedicineDetail]
    degraded: Optional[bool] = False

# LabSense Schemas
class Biomarker(BaseModel):
    name: str
    value: str
    status: str

class DietDay(BaseModel):
    day: str
    meals_summary: str

class LabSenseResponse(BaseModel):
    biomarkers: List[Biomarker]
    summary_explanation: str
    summary_explanation_urdu: str
    summary_explanation_roman_urdu: str
    dietary_advice: str
    dietary_advice_urdu: str
    dietary_advice_roman_urdu: str
    diet_plan: List[DietDay]
    degraded: Optional[bool] = False

# NutriScan Schemas
class NutriScanResponse(BaseModel):
    food_identified: str
    food_identified_urdu: str
    food_identified_roman_urdu: str
    estimated_calories: int
    glycemic_safety_score: Literal["Low Risk", "Medium Risk", "High Risk"]
    advice: str
    advice_urdu: str
    advice_roman_urdu: str
    degraded: Optional[bool] = False

# SkinSense Schemas
class SkinSenseResponse(BaseModel):
    condition_identified: str
    condition_identified_urdu: str
    condition_identified_roman_urdu: str
    severity: Literal["mild", "moderate", "severe"]
    description: str
    description_urdu: str
    description_roman_urdu: str
    recommended_action: str
    recommended_action_urdu: str
    recommended_action_roman_urdu: str
    requires_doctor_consult: bool
    disclaimer: str
    disclaimer_urdu: str
    disclaimer_roman_urdu: str
    degraded: Optional[bool] = False

class ChatbotRequest(BaseModel):
    session_id: str
    message: str
    is_offline: bool = False
    mock: bool = False

class ChatbotResponse(BaseModel):
    reply: str
    reply_urdu: Optional[str] = None
    reply_roman_urdu: Optional[str] = None
