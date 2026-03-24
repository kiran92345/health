from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import json
import re
import uuid
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SymptomEntry(BaseModel):
    name: str
    category: str
    days: int


class AnalysisRequest(BaseModel):
    symptoms_text: str
    symptoms: List[SymptomEntry]
    language: str = "english"
    user_name: str = "User"
    device_id: str


@api_router.get("/")
async def root():
    return {"message": "AI Health Assistant API"}


@api_router.post("/analyze")
async def analyze_symptoms(request: AnalysisRequest):
    language_map = {
        "english": "English",
        "telugu": "Telugu (తెలుగు)",
        "hindi": "Hindi (हिंदी)",
        "tamil": "Tamil (தமிழ்)"
    }
    lang_name = language_map.get(request.language, "English")

    symptoms_detail = "\n".join([
        f"- {s.name} ({s.category} symptom, experiencing for {s.days} day(s))"
        for s in request.symptoms
    ])

    prompt = f"""You are an expert medical AI diagnostician. Analyze the patient symptoms and provide a comprehensive health report.

Patient Name: {request.user_name}
Reported symptoms: {request.symptoms_text}
Detailed breakdown:
{symptoms_detail}

CRITICAL INSTRUCTIONS:
1. ALL text (disease names, descriptions, food items, precautions, when_to_consult_doctor) MUST be written in {lang_name}.
2. Return ONLY valid JSON. No markdown, no code blocks, no extra text.
3. If a single symptom: provide 2-3 most common associated diseases.
4. If multiple symptoms: predict the 1-3 most likely diseases based on the combination.
5. Be medically accurate and evidence-based.

Return EXACTLY this JSON structure:
{{
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "predicted_diseases": [
    {{
      "name": "Disease Name in {lang_name}",
      "description": "Detailed 3-4 sentence description in {lang_name}",
      "confidence_score": 82,
      "indication_level": "orange",
      "foods_to_eat": ["food1 in {lang_name}", "food2", "food3", "food4", "food5"],
      "foods_to_avoid": ["food1 in {lang_name}", "food2", "food3", "food4"],
      "precautions": ["precaution1 in {lang_name}", "precaution2", "precaution3", "precaution4", "precaution5"],
      "when_to_consult_doctor": "Specific conditions requiring medical attention in {lang_name}"
    }}
  ]
}}

indication_level rules: "green"=mild/home treatable, "orange"=moderate/monitor closely, "red"=severe/emergency
confidence_score: integer 40-95 based on symptom match strength"""

    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        chat = LlmChat(
            api_key=api_key,
            session_id=f"analysis-{uuid.uuid4()}",
            system_message="You are a medical AI diagnostician. Return ONLY valid JSON. No markdown, no code blocks."
        ).with_model("gemini", "gemini-3-flash-preview")

        user_msg = UserMessage(text=prompt)
        response = await chat.send_message(user_msg)

        cleaned = re.sub(r'```(?:json)?\s*', '', response).strip()
        cleaned = re.sub(r'```\s*$', '', cleaned).strip()

        json_match = re.search(r'\{[\s\S]*\}', cleaned)
        if json_match:
            result = json.loads(json_match.group())
        else:
            result = json.loads(cleaned)

        history_item = {
            "id": str(uuid.uuid4()),
            "device_id": request.device_id,
            "symptoms_text": request.symptoms_text,
            "symptoms": [s.model_dump() for s in request.symptoms],
            "keywords": result.get("keywords", []),
            "predicted_diseases": result.get("predicted_diseases", []),
            "language": request.language,
            "user_name": request.user_name,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.health_history.insert_one(history_item)

        return result

    except json.JSONDecodeError as e:
        logger.error(f"JSON decode error: {e}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")
    except Exception as e:
        logger.error(f"Analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/history/{device_id}")
async def get_history(device_id: str):
    items = await db.health_history.find(
        {"device_id": device_id}, {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return items


@api_router.delete("/history/{device_id}/{item_id}")
async def delete_history_item(device_id: str, item_id: str):
    result = await db.health_history.delete_one({"id": item_id, "device_id": device_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"success": True}


@api_router.delete("/history/{device_id}")
async def clear_all_history(device_id: str):
    await db.health_history.delete_many({"device_id": device_id})
    return {"success": True}


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
