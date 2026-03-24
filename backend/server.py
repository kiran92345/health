from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, json, re, uuid, difflib
from pathlib import Path
from pydantic import BaseModel
from typing import List, Any, Optional
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
app = FastAPI()
api_router = APIRouter(prefix="/api")
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ── Medical vocabulary for NLP correction ──────────────────────────────────
MEDICAL_VOCAB = [
    "headache","head ache","migraine","fever","high temperature","cough",
    "dry cough","sore throat","runny nose","nasal congestion","body ache",
    "fatigue","weakness","tiredness","nausea","vomiting","diarrhea",
    "constipation","abdominal pain","stomach pain","stomach cramps","bloating",
    "heartburn","indigestion","chest pain","chest tightness","shortness of breath",
    "breathlessness","palpitations","rapid heartbeat","dizziness","vertigo",
    "lightheadedness","fainting","loss of balance","back pain","lower back pain",
    "neck pain","shoulder pain","knee pain","hip pain","joint pain","muscle pain",
    "muscle weakness","muscle spasms","skin rash","itching","hives","redness",
    "swelling","bruising","eye pain","blurred vision","red eyes","ear pain",
    "hearing loss","toothache","jaw pain","mouth sores","difficulty swallowing",
    "weight loss","weight gain","loss of appetite","excessive thirst",
    "frequent urination","painful urination","dark urine","blood in urine",
    "blood in stool","yellowing of skin","pale skin","numbness","tingling",
    "burning sensation","tremors","shaking","hair loss","excessive sweating",
    "night sweats","chills","hot flashes","anxiety","depression","mood swings",
    "confusion","memory loss","insomnia","insomnia","loss of smell","loss of taste",
    "dry mouth","cold hands","swollen lymph nodes","irregular heartbeat",
    "high blood pressure","low blood pressure","slow healing wounds",
    "frequent infections","unusual bleeding","ringing in ears"
]

def correct_symptoms(symptoms: List[str]) -> List[str]:
    corrected = []
    for s in symptoms:
        s_lower = s.lower().strip()
        if not s_lower:
            continue
        if s_lower in MEDICAL_VOCAB:
            corrected.append(s_lower)
        else:
            matches = difflib.get_close_matches(s_lower, MEDICAL_VOCAB, n=1, cutoff=0.55)
            corrected.append(matches[0] if matches else s_lower)
    return list(dict.fromkeys(corrected))  # preserve order, deduplicate

def get_specialist(disease: str) -> str:
    d = disease.lower()
    if any(k in d for k in ["heart","cardiac","coronary","angina","palpitation"]): return "Cardiologist"
    if any(k in d for k in ["lung","pulmon","asthma","copd","pneumonia","respiratory","bronch"]): return "Pulmonologist"
    if any(k in d for k in ["gastro","stomach","liver","intestin","colon","bowel","ulcer","acid","hepat"]): return "Gastroenterologist"
    if any(k in d for k in ["skin","derma","eczema","psoria","acne","rash"]): return "Dermatologist"
    if any(k in d for k in ["brain","neuro","migraine","epilep","parkin","alzhei","stroke","vertigo"]): return "Neurologist"
    if any(k in d for k in ["bone","joint","arthri","ortho","fracture","spine","back pain","muscle"]): return "Orthopedic Specialist"
    if any(k in d for k in ["kidney","renal","nephro","urin"]): return "Nephrologist"
    if any(k in d for k in ["thyroid","diabet","hormonal","endocr","metabol","obesity"]): return "Endocrinologist"
    if any(k in d for k in ["eye","ophthal","vision","cataract","glaucoma"]): return "Ophthalmologist"
    if any(k in d for k in ["ear","nose","throat","sinus","tonsil","ent","rhinit"]): return "ENT Specialist"
    if any(k in d for k in ["depress","anxiet","mental","psychi","bipolar","schizo","insomnia"]): return "Psychiatrist"
    if any(k in d for k in ["blood","anemia","leukemia","lymphoma","thalassemia"]): return "Hematologist"
    if any(k in d for k in ["allerg","immun","autoimmune","lupus","rheuma"]): return "Rheumatologist/Immunologist"
    return "General Physician"

# ── Request models ─────────────────────────────────────────────────────────
class AnalysisRequest(BaseModel):
    # New structured format
    major_symptoms: List[str] = []
    minor_symptoms: List[str] = []
    description: str = ""
    duration: int = 1
    additional_symptoms: List[str] = []
    # Legacy fallback
    symptoms_text: str = ""
    symptoms: List[Any] = []
    language: str = "english"
    user_name: str = "User"
    device_id: str

@api_router.get("/")
async def root():
    return {"message": "AI Health Assistant API v2"}

@api_router.get("/symptom-suggestions")
async def get_suggestions(q: str = Query(default="")):
    if not q or len(q) < 2:
        return MEDICAL_VOCAB[:20]
    q_l = q.lower()
    exact = [s for s in MEDICAL_VOCAB if q_l in s.lower()]
    fuzzy = difflib.get_close_matches(q_l, MEDICAL_VOCAB, n=6, cutoff=0.5)
    result = list(dict.fromkeys(exact[:12] + fuzzy))[:15]
    return result

@api_router.post("/analyze")
async def analyze_symptoms(request: AnalysisRequest):
    lang_map = {"english": "English", "telugu": "Telugu (తెలుగు)",
                "hindi": "Hindi (हिंदी)", "tamil": "Tamil (தமிழ்)"}
    lang_name = lang_map.get(request.language, "English")

    # Merge all symptoms
    if request.major_symptoms or request.minor_symptoms:
        major_raw = request.major_symptoms
        minor_raw = request.minor_symptoms
        additional_raw = request.additional_symptoms
    else:
        raw = [s.get("name","") if isinstance(s, dict) else str(s) for s in request.symptoms]
        major_raw = raw[:max(1,len(raw)//2)]
        minor_raw = raw[len(raw)//2:]
        additional_raw = []

    # NLP preprocessing
    major_c = correct_symptoms(major_raw)
    minor_c  = correct_symptoms(minor_raw)
    add_c    = correct_symptoms(additional_raw)

    symptoms_text = request.symptoms_text or ", ".join(major_c + minor_c + add_c)

    prompt = f"""You are a clinical AI system using ensemble learning (Random Forest-style) for disease prediction.

PATIENT DATA:
- Name: {request.user_name}
- Major Symptoms (3x weight): {', '.join(major_c) if major_c else 'none reported'}
- Minor Symptoms (1x weight): {', '.join(minor_c) if minor_c else 'none reported'}
- Additional Symptoms (2x weight): {', '.join(add_c) if add_c else 'none'}
- Clinical Description: {request.description or 'Not provided'}
- Duration: {request.duration} day(s)

ANALYSIS PIPELINE:
1. Symptom Normalization → map to standard ICD clinical terminology
2. Feature Weighting → major:3x, additional:2x, minor:1x
3. Temporal Analysis → duration affects severity scoring (>7 days = elevated concern)
4. Symptom Clustering → identify inflammatory/infectious/metabolic/neurological patterns
5. Differential Diagnosis → rank top 3 conditions by posterior probability
6. Confidence Calibration → realistic scoring (ensemble models never reach 100%)

LANGUAGE: ALL output text MUST be in {lang_name} ONLY. No English in text fields if {lang_name} != English.

Return ONLY valid JSON (no markdown, no code blocks):
{{
  "corrected_symptoms": ["normalized symptom 1", "normalized symptom 2"],
  "analysis_insights": "2-3 sentence clinical reasoning in {lang_name}",
  "overall_severity": "low",
  "predicted_diseases": [
    {{
      "name": "Disease name in {lang_name}",
      "description": "3-4 sentence description in {lang_name}",
      "confidence_score": 72,
      "indication_level": "orange",
      "severity": "moderate",
      "specialist_type": "General Physician",
      "foods_to_eat": ["5 specific foods in {lang_name}"],
      "foods_to_avoid": ["4 foods in {lang_name}"],
      "precautions": ["5 precautions in {lang_name}"],
      "when_to_consult_doctor": "Specific urgent symptoms in {lang_name}"
    }}
  ]
}}

RULES:
- confidence_score: integer 42-87 (NEVER 88-100 — ensemble models have uncertainty)
- indication_level: "green"=mild home-treatable, "orange"=moderate needs monitoring, "red"=severe/emergency
- severity: "low"=manageable, "moderate"=needs monitoring, "high"=immediate care
- specialist_type: The correct medical specialty for this disease
- Provide 1–3 diseases ranked by likelihood (most likely first)"""

    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        chat = LlmChat(
            api_key=api_key,
            session_id=f"analysis-{uuid.uuid4()}",
            system_message="You are a clinical medical AI. Return ONLY valid JSON."
        ).with_model("gemini", "gemini-3-flash-preview")
        response = await chat.send_message(UserMessage(text=prompt))

        cleaned = re.sub(r'```(?:json)?\s*', '', response).strip()
        cleaned = re.sub(r'```\s*$', '', cleaned).strip()
        json_match = re.search(r'\{[\s\S]*\}', cleaned)
        result = json.loads(json_match.group() if json_match else cleaned)

        # Enrich with specialist
        for d in result.get("predicted_diseases", []):
            if not d.get("specialist_type"):
                d["specialist_type"] = get_specialist(d.get("name",""))

        history_item = {
            "id": str(uuid.uuid4()), "device_id": request.device_id,
            "symptoms_text": symptoms_text,
            "major_symptoms": major_c, "minor_symptoms": minor_c,
            "description": request.description, "duration": request.duration,
            "keywords": result.get("corrected_symptoms", []),
            "predicted_diseases": result.get("predicted_diseases", []),
            "overall_severity": result.get("overall_severity", "low"),
            "language": request.language, "user_name": request.user_name,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.health_history.insert_one(history_item)
        return result

    except json.JSONDecodeError as e:
        logger.error(f"JSON error: {e}")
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
    r = await db.health_history.delete_one({"id": item_id, "device_id": device_id})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"success": True}

@api_router.delete("/history/{device_id}")
async def clear_history(device_id: str):
    await db.health_history.delete_many({"device_id": device_id})
    return {"success": True}


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware, allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS','*').split(','),
    allow_methods=["*"], allow_headers=["*"]
)

@app.on_event("shutdown")
async def shutdown():
    client.close()
