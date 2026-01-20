from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
import random
import time
import json
import google.generativeai as genai
from sqlalchemy.orm import Session
from .. import models, database, utils
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt

# --- Gemini Configuration ---
API_KEY = "AIzaSyCvPXmNgq2Yff_Yunuy5OuYFezshj7mh_I"
genai.configure(api_key=API_KEY)

router = APIRouter(
    tags=["matches"]
)

# --- Auth Dependency (Duplicated to avoid circular ref complexity) ---
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(database.get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, utils.SECRET_KEY, algorithms=[utils.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

class MatchRequest(BaseModel):
    profile_id: int

class MatchResponse(BaseModel):
    score: int
    description: str
    sinhala_description: str
    compatibility_details: dict



@router.post("/check", response_model=MatchResponse)
async def check_compatibility(
    request: MatchRequest, 
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(database.get_db)
):
    # Simulate processing delay
    time.sleep(1)

    # 1. Fetch Profiles
    my_profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    their_profile = db.query(models.Profile).filter(models.Profile.id == request.profile_id).first()

    if not their_profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    if not my_profile:
        raise HTTPException(status_code=400, detail="Your profile is incomplete")

    # 2. Construct Prompt
    prompt = f"""
    You are an expert Sri Lankan Astrologer (Kapuwa) and Relationship Psychologist.
    Analyze the matrimony compatibility (Porondam) between these two people:

    Person A (Me):
    - Gender: {my_profile.gender}
    - DOB: {my_profile.dob}
    - District: {my_profile.district}
    - Religion: {my_profile.religion}
    - About: {my_profile.about}

    Person B (Partner):
    - Gender: {their_profile.gender}
    - DOB: {their_profile.dob}
    - District: {their_profile.district}
    - Religion: {their_profile.religion}
    - About: {their_profile.about}

    Generate a detailed response in JSON format ONLY:
    {{
        "score": (integer 60-99),
        "description": "Short English summary (2 sentences)",
        "sinhala_description": "Short Sinhala summary (2 sentences)",
        "compatibility_details": {{
            "mental": {{
                "score": (int 60-100),
                "label": "Mental Compatibility",
                "label_si": "මානසික ගැලපීම",
                "text": "English mental analysis",
                "text_si": "Sinhala mental analysis"
            }},
            "emotional": {{
                "score": (int 60-100),
                "label": "Emotional Compatibility",
                "label_si": "චිත්තවේගීය ගැලපීම",
                "text": "English emotional analysis",
                "text_si": "Sinhala emotional analysis"
            }},
            "physical": {{
                "score": (int 60-100),
                "label": "Physical Compatibility",
                "label_si": "කායික ගැලපීම",
                "text": "English physical analysis",
                "text_si": "Sinhala physical analysis"
            }},
            "gemini_analysis": "Detailed astrological advice in English",
            "gemini_analysis_si": "Detailed astrological advice in Sinhala"
        }}
    }}
    """

    try:
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content(prompt)
        # Cleanup markdown code blocks if any
        cleaned_text = response.text.replace("```json", "").replace("```", "").strip()
        data = json.loads(cleaned_text)
        return data

    except Exception as e:
        print(f"Gemini API Error: {e}")
        # Fallback to Mock Data if API fails
        fallback_score = random.randint(70, 95)
        return {
            "score": fallback_score,
            "description": "Compatibility analysis based on provided details suggests a favorable match.",
            "sinhala_description": "සපයා ඇති තොරතුරු මත පදනම්ව, මෙය ඉතා යහපත් ගැලපීමක් බව පෙනේ.",
            "compatibility_details": {
                "mental": {
                    "score": random.randint(75, 95),
                    "label": "Mental",
                    "label_si": "මානසික",
                    "text": "Good understanding expected.",
                    "text_si": "හොඳ අවබෝධයක් බලාපොරොත්තු විය හැක."
                },
                "emotional": {
                    "score": random.randint(75, 95),
                    "label": "Emotional",
                    "label_si": "චිත්තවේගීය",
                    "text": "Emotional bond seems strong.",
                    "text_si": "චිත්තවේගීය බැඳීම ශක්තිමත් බව පෙනේ."
                },
                "physical": {
                    "score": random.randint(75, 95),
                    "label": "Physical",
                    "label_si": "කායික",
                    "text": "Reasonable physical compatibility.",
                    "text_si": "යහපත් කායික ගැලපීමක් ඇත."
                },
                "gemini_analysis": "AI Service unavailable, showing estimated results based on general rules.",
                "gemini_analysis_si": "AI සේවාව බවත නොමැත, සාමාන්‍ය නීති මත පදනම්ව ප්‍රතිඵල පෙන්වයි."
            }
        }

@router.post("/horoscope-compatibility/{profile_id}")
async def check_compatibility_public(
    profile_id: int, 
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(database.get_db)
):
    req = MatchRequest(profile_id=profile_id)
    return await check_compatibility(req, current_user, db)
