import os
import json
import requests
from dotenv import load_dotenv

from google import genai
from google.genai import types

load_dotenv()

# Initialize the client globally to reuse connection pools
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
google_client = genai.Client(api_key=GOOGLE_API_KEY) if GOOGLE_API_KEY else None

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

class LLMManager:
    @staticmethod
    def _call_ollama(prompt: str, schema_name: str) -> dict:
        """Calls local Gemma 4b via Ollama (Offline Mode)"""
        def make_request(prompt_text):
            response = requests.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": "gemma4:e4b",
                    "prompt": prompt_text,
                    "stream": False,
                    "format": "json",
                    "think": False
                },
                timeout=180
            )
            response.raise_for_status()
            return response.json()

        try:
            initial_prompt = prompt + f"\n\nRespond strictly in valid JSON matching the {schema_name} schema."
            data = make_request(initial_prompt)
            
            try:
                parsed_json = json.loads(data.get("response", "{}"))
            except json.JSONDecodeError:
                retry_prompt = initial_prompt + "\n\nYour last response was not valid JSON. Return ONLY valid JSON, no other text."
                data = make_request(retry_prompt)
                parsed_json = json.loads(data.get("response", "{}"))
                
            if isinstance(parsed_json, list):
                if schema_name == "MediScanResponse":
                    return {"medicines": parsed_json}
                if len(parsed_json) > 0:
                    return parsed_json[0]
                return {}
            return parsed_json
        except Exception as e:
            import traceback
            traceback.print_exc()
            mock_data = LLMManager._get_mock_response(schema_name)
            return {"degraded": True, **mock_data}
            
    @staticmethod
    def _call_google_cloud(prompt: str, schema_name: str, image_bytes: bytes = None, mime_type: str = "image/jpeg") -> dict:
        model_name = "gemma-4-31b-it"

        if not google_client:
            print("Google API Key missing, falling back to mock response.")
            mock_data = LLMManager._get_mock_response(schema_name)
            return {"degraded": True, **mock_data}

        def make_request(prompt_text):
            contents = [prompt_text]
            if image_bytes:
                image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)
                contents.insert(0, image_part)
                
            response = google_client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(
                    thinking_config=types.ThinkingConfig(thinking_level="minimal")
                )
            )
            text = response.text.strip()
            if text.startswith("```json"):
                text = text[7:-3]
            elif text.startswith("```"):
                text = text[3:-3]
            if not text:
                raise ValueError("The AI returned an completely empty response! (Blank string)")
            return text

        try:
            initial_prompt = prompt + f"\n\nRespond strictly in valid JSON matching the {schema_name} schema. Do not include markdown code blocks."
            text = make_request(initial_prompt)
            
            try:
                parsed_json = json.loads(text)
            except json.JSONDecodeError:
                retry_prompt = initial_prompt + "\n\nYour last response was not valid JSON. Return ONLY valid JSON, no other text."
                text = make_request(retry_prompt)
                parsed_json = json.loads(text)

            if isinstance(parsed_json, list):
                if schema_name == "MediScanResponse":
                    return {"medicines": parsed_json}
                if len(parsed_json) > 0:
                    return parsed_json[0]
                return {}
            return parsed_json
        except Exception as e:
            import traceback
            traceback.print_exc()
            mock_data = LLMManager._get_mock_response(schema_name)
            return {"degraded": True, **mock_data}

    @staticmethod
    def process_triage(symptoms: str, is_offline: bool, mock: bool = False) -> dict:
        if mock or os.getenv("MOCK_MODE", "").lower() == "true":
            return LLMManager._get_mock_response("TriageResponse")
        prompt = f"""Analyze these symptoms: {symptoms}. Classify urgency (High, Medium, Low) and provide action steps.
You must return exactly this JSON structure:
{{
    "urgency": "High/Medium/Low",
    "urgency_urdu": "Urdu translation of urgency",
    "urgency_roman_urdu": "Roman Urdu of urgency",
    "action_steps": ["step 1", "step 2"],
    "action_steps_urdu": ["Urdu step 1", "Urdu step 2"],
    "action_steps_roman_urdu": ["Roman Urdu step 1", "Roman Urdu step 2"]
}}"""
        if is_offline:
            return LLMManager._call_ollama(prompt, "TriageResponse")
        return LLMManager._call_google_cloud(prompt, "TriageResponse")

    @staticmethod
    def process_mediscan(image_bytes: bytes, mime_type: str, is_offline: bool, mock: bool = False) -> dict:
        if mock or os.getenv("MOCK_MODE", "").lower() == "true":
            return LLMManager._get_mock_response("MediScanResponse")
        prompt = """Read this prescription and extract ALL medicines including their name, dosage, timing, instructions, and translation of the medicine's purpose in Urdu script AND in Roman Urdu (Latin transliteration).
You must return exactly this JSON structure:
{
    "medicines": [
        {
            "medicine_name": "extracted name",
            "dosage": "extracted dosage",
            "timing": "extracted timing",
            "instructions": "extracted instructions",
            "purpose_urdu": "Urdu script detailing the medicine's main purpose (e.g., 'بخار اور درد کے لیے')",
            "purpose_roman_urdu": "Roman Urdu transliteration of the purpose (e.g., 'bukhar aur dard ke liye')"
        }
    ]
}"""
        if is_offline:
            return LLMManager._call_ollama(prompt, "MediScanResponse")
        return LLMManager._call_google_cloud(prompt, "MediScanResponse", image_bytes, mime_type)

    @staticmethod
    def process_labsense(image_bytes: bytes, mime_type: str, is_offline: bool, mock: bool = False) -> dict:
        if mock or os.getenv("MOCK_MODE", "").lower() == "true":
            return LLMManager._get_mock_response("LabSenseResponse")
        
        from services.nutrition_data import PAKISTANI_FOODS
        allowed_foods = ", ".join([f["name"] for f in PAKISTANI_FOODS])
        
        prompt = f"""Analyze this lab report. Identify ALL biomarkers (including low, high, and normal values) and status them (Normal, High, or Low).
Also provide a 7-day personalized diet plan that is built ONLY from the following allowed Pakistani foods list:
[{allowed_foods}]

You must return exactly this JSON structure:
{{
    "biomarkers": [
        {{"name": "marker name", "value": "value", "status": "Normal/High/Low"}}
    ],
    "summary_explanation": "simple explanation of the findings",
    "summary_explanation_urdu": "Urdu translation of summary",
    "summary_explanation_roman_urdu": "Roman Urdu of summary",
    "dietary_advice": "general dietary advice based on findings",
    "dietary_advice_urdu": "Urdu translation of advice",
    "dietary_advice_roman_urdu": "Roman Urdu of advice",
    "diet_plan": [
        {{"day": "Day 1", "meals_summary": "Breakfast, lunch, dinner and snacks using only the allowed foods"}},
        {{"day": "Day 2", "meals_summary": "..."}},
        {{"day": "Day 3", "meals_summary": "..."}},
        {{"day": "Day 4", "meals_summary": "..."}},
        {{"day": "Day 5", "meals_summary": "..."}},
        {{"day": "Day 6", "meals_summary": "..."}},
        {{"day": "Day 7", "meals_summary": "..."}}
    ]
}}"""
        if is_offline:
            return LLMManager._call_ollama(prompt, "LabSenseResponse")
        return LLMManager._call_google_cloud(prompt, "LabSenseResponse", image_bytes, mime_type)
        
    @staticmethod
    def process_nutriscan(image_bytes: bytes, mime_type: str, is_offline: bool, mock: bool = False) -> dict:
        if mock or os.getenv("MOCK_MODE", "").lower() == "true":
            return LLMManager._get_mock_response("NutriScanResponse")
        prompt = """Identify the food in this image. Estimate calories, provide a glycemic safety score for diabetics, and give brief advice.
You must return exactly this JSON structure:
{{
    "food_identified": "food name",
    "food_identified_urdu": "Urdu food name",
    "food_identified_roman_urdu": "Roman Urdu food name",
    "estimated_calories": 500,
    "glycemic_safety_score": "High Risk/Medium Risk/Low Risk",
    "advice": "brief advice",
    "advice_urdu": "Urdu advice",
    "advice_roman_urdu": "Roman Urdu advice"
}}"""
        if is_offline:
            return LLMManager._call_ollama(prompt, "NutriScanResponse")
        return LLMManager._call_google_cloud(prompt, "NutriScanResponse", image_bytes, mime_type)

    @staticmethod
    def process_skinsense(image_bytes: bytes, mime_type: str, is_offline: bool, mock: bool = False) -> dict:
        if mock or os.getenv("MOCK_MODE", "").lower() == "true":
            return LLMManager._get_mock_response("SkinSenseResponse")
        prompt = """Analyze this image of a skin condition.
Identify the condition, assess severity (mild, moderate, or severe), provide a description, and recommend an action.
Determine if a doctor consultation is required.
You MUST include a disclaimer field explicitly stating that this is not a medical diagnosis and a dermatologist should be consulted for confirmation, especially if severity is moderate or severe.
You must return exactly this JSON structure:
{
    "condition_identified": "condition name",
    "condition_identified_urdu": "Urdu condition name",
    "condition_identified_roman_urdu": "Roman Urdu condition name",
    "severity": "mild/moderate/severe",
    "description": "brief description",
    "description_urdu": "Urdu description",
    "description_roman_urdu": "Roman Urdu description",
    "recommended_action": "recommended action",
    "recommended_action_urdu": "Urdu recommended action",
    "recommended_action_roman_urdu": "Roman Urdu recommended action",
    "requires_doctor_consult": true/false,
    "disclaimer": "This is an AI analysis, not a medical diagnosis. Please consult a dermatologist.",
    "disclaimer_urdu": "Urdu disclaimer",
    "disclaimer_roman_urdu": "Roman Urdu disclaimer"
}"""
        if is_offline:
            return LLMManager._call_ollama(prompt, "SkinSenseResponse")
        return LLMManager._call_google_cloud(prompt, "SkinSenseResponse", image_bytes, mime_type)

    @staticmethod
    def process_chatbot(message: str, context: str, is_offline: bool, mock: bool = False) -> dict:
        if mock or os.getenv("MOCK_MODE", "").lower() == "true":
            return {"reply": "Hi there! This is a mock response from SehatSaathi. You can ask me about your previous test results."}
        prompt = f"""You are SehatSaathi's assistant. Here is the user's session history across MediScan, Triage, LabSense, NutriScan, and SkinSense today: 
{context}

Answer their question helpfully, referencing specific past results when relevant. Keep answers concise and caring. If the question suggests a medical emergency, tell them to seek in-person care immediately.

You must return exactly this JSON structure:
{{
    "reply": "your response",
    "reply_urdu": "Urdu translation of your response",
    "reply_roman_urdu": "Roman Urdu translation of your response"
}}

User's Question: {message}
"""
        if is_offline:
            return LLMManager._call_ollama(prompt, "ChatbotResponse")
        return LLMManager._call_google_cloud(prompt, "ChatbotResponse")

    @staticmethod
    def _get_mock_response(schema_name: str) -> dict:
        """Mock responses for robust offline testing without real AI"""
        mocks = {
            "TriageResponse": {
                "urgency": "High",
                "urgency_urdu": "شدید",
                "urgency_roman_urdu": "Shadeed",
                "action_steps": ["Refer to nearest hospital immediately.", "Administer paracetamol if fever > 101F."],
                "action_steps_urdu": ["فوری طور پر قریبی ہسپتال جائیں۔", "اگر بخار 101F سے زیادہ ہو تو پیراسیٹامول لیں۔"],
                "action_steps_roman_urdu": ["Fauri taur par qareebi haspatal jayen.", "Agar bukhar 101F se zyada ho to paracetamol lein."]
            },
            "MediScanResponse": {
                "medicines": [
                    {
                        "medicine_name": "Augmentin",
                        "dosage": "625mg",
                        "timing": "Twice a day",
                        "instructions": "Take after meals for 5 days.",
                        "purpose_urdu": "انفیکشن کے علاج کے لیے (اینٹی بائیوٹک)",
                        "purpose_roman_urdu": "Infection ke ilaaj ke liye (antibiotic)"
                    },
                    {
                        "medicine_name": "Panadol",
                        "dosage": "500mg",
                        "timing": "Three times a day",
                        "instructions": "Take as needed for pain or fever.",
                        "purpose_urdu": "بخار اور درد کو کم کرنے کے لیے",
                        "purpose_roman_urdu": "Bukhar aur dard ko kam karne ke liye"
                    }
                ]
            },
            "LabSenseResponse": {
                "biomarkers": [
                    {"name": "Hemoglobin", "value": "10.2 g/dL", "status": "Low"},
                    {"name": "Cholesterol", "value": "240 mg/dL", "status": "High"},
                    {"name": "Blood Glucose", "value": "90 mg/dL", "status": "Normal"},
                    {"name": "Iron", "value": "35 mcg/dL", "status": "Low"}
                ],
                "summary_explanation": "Your blood oxygen carrier (Hemoglobin) and Iron are low, and your cholesterol is slightly high.",
                "summary_explanation_urdu": "آپ کا ہیموگلوبن اور آئرن کم ہے، اور کولیسٹرول تھوڑا زیادہ ہے۔",
                "summary_explanation_roman_urdu": "Aap ka hemoglobin aur iron kam hai, aur cholesterol thora zyada hai.",
                "dietary_advice": "Eat more iron-rich foods like spinach and whole wheat roti. Reduce oil and ghee.",
                "dietary_advice_urdu": "آئرن سے بھرپور غذائیں کھائیں جیسے پالک اور گندم کی روٹی۔ تیل اور گھی کم کریں۔",
                "dietary_advice_roman_urdu": "Iron se bharpoor ghizayen khayen jaise palak aur gandum ki roti. Tail aur ghee kam karen.",
                "diet_plan": [
                    {"day": "Day 1", "meals_summary": "Breakfast: Boiled Egg & Chapati (Whole Wheat). Lunch: Daal Mong/Masoor with Salad. Dinner: Palak Paneer & Chapati (Whole Wheat). Snack: Apple."},
                    {"day": "Day 2", "meals_summary": "Breakfast: Egg Omelette & Paratha. Lunch: Lobia (Black-eyed peas curry). Dinner: Chicken Salan & Tandoori Roti. Snack: Dates."},
                    {"day": "Day 3", "meals_summary": "Breakfast: Yogurt & Banana. Lunch: Daal Mash & Chapati. Dinner: Seekh Kebab & Cucumber Salad. Snack: Almonds."},
                    {"day": "Day 4", "meals_summary": "Breakfast: Boiled Egg & Chapati. Lunch: Chana Masala with salad. Dinner: Chicken Biryani with Raita. Snack: Guava."},
                    {"day": "Day 5", "meals_summary": "Breakfast: Egg Omelette & Chapati. Lunch: Lobia leftover. Dinner: Fried Fish & Cucumber Salad. Snack: Walnuts."},
                    {"day": "Day 6", "meals_summary": "Breakfast: Yogurt & Apples. Lunch: Chicken Pulao. Dinner: Beef Keema & Tandoori Roti. Snack: Orange."},
                    {"day": "Day 7", "meals_summary": "Breakfast: Boiled Egg & Paratha. Lunch: Aloo Palak & Chapati. Dinner: Kofta Curry & Tandoori Roti. Snack: Pista."}
                ]
            },
            "NutriScanResponse": {
                "food_identified": "Chicken Biryani",
                "food_identified_urdu": "چکن بریانی",
                "food_identified_roman_urdu": "Chicken Biryani",
                "estimated_calories": 550,
                "glycemic_safety_score": "High Risk",
                "advice": "Spike in blood sugar expected. Consider a smaller portion or swap white rice for brown.",
                "advice_urdu": "بلڈ شوگر بڑھنے کا امکان ہے۔ مقدار کم کریں یا براؤن چاول استعمال کریں۔",
                "advice_roman_urdu": "Blood sugar barhne ka imkaan hai. Miqdar kam karen ya brown chawal istemaal karen."
            },
            "SkinSenseResponse": {
                "condition_identified": "Contact Dermatitis / Eczema",
                "condition_identified_urdu": "چھوت کی سوزش / ایگزیما",
                "condition_identified_roman_urdu": "Chhoot ki suzish / Eczema",
                "severity": "moderate",
                "description": "Red, itchy, and inflamed skin patches visible in the affected area.",
                "description_urdu": "متاثرہ حصے پر سرخ، خارش دار، اور سوجی ہوئی جلد۔",
                "description_roman_urdu": "Mutasira hisse par surkh, kharish dar, aur suji hui jild.",
                "recommended_action": "Apply a gentle moisturizer or hydrocortisone cream. Avoid potential allergens.",
                "recommended_action_urdu": "نرم موئسچرائزر یا ہائیڈروکارٹیسون کریم لگائیں۔ ممکنہ الرجی سے بچیں۔",
                "recommended_action_roman_urdu": "Narm moisturizer ya hydrocortisone cream lagayen. Mumkina allergy se bachen.",
                "requires_doctor_consult": True,
                "disclaimer": "NOTE: This AI analysis is NOT a medical diagnosis. Please consult a qualified dermatologist for a proper diagnosis and treatment plan.",
                "disclaimer_urdu": "نوٹ: یہ AI تجزیہ طبی تشخیص نہیں ہے۔ براہ کرم مناسب تشخیص کے لیے ماہر امراض جلد سے رجوع کریں۔",
                "disclaimer_roman_urdu": "Note: Yeh AI tajziya tibbi tashkhees nahi hai. Barah karam munasib tashkhees ke liye mahir amraaz-e-jild se ruju karen."
            },
            "ChatbotResponse": {
                "reply": "Hi there! This is a mock response from SehatSaathi. You can ask me about your previous test results.",
                "reply_urdu": "ہیلو! یہ صحت ساتھی کی طرف سے ایک فرضی جواب ہے۔ آپ مجھ سے اپنے پچھلے ٹیسٹ کے نتائج کے بارے میں پوچھ سکتے ہیں۔",
                "reply_roman_urdu": "Hello! Yeh SehatSaathi ki taraf se ek farzi jawab hai. Aap mujhse apne pichle test ke nataij ke bare mein pooch sakte hain."
            }
        }
        return mocks.get(schema_name, {})

