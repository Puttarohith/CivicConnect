import os
import json
import re
from typing import Optional, Dict, Any

ALLOWED_CATEGORIES = [
    "Pothole", "Road Damage", "Garbage", "Streetlight", "Water Leakage",
    "Drainage", "Sewage", "Traffic Signal", "Public Property Damage",
    "Illegal Dumping", "Other"
]

ALLOWED_SEVERITIES = ["Low", "Medium", "High", "Critical"]

DEPARTMENT_MAPPING = {
    "Pothole": "Roads & Infrastructure",
    "Road Damage": "Roads & Infrastructure",
    "Garbage": "Sanitation",
    "Illegal Dumping": "Sanitation",
    "Water Leakage": "Water Supply",
    "Streetlight": "Electricity",
    "Traffic Signal": "Traffic Management",
    "Drainage": "Drainage & Sewage",
    "Sewage": "Drainage & Sewage",
    "Public Property Damage": "Public Works",
    "Other": "General Civic Services"
}

def fallback_classification(title: str, description: str, image_provided: bool = False) -> Dict[str, Any]:
    text = (title + " " + description).lower()
    
    category = "Other"
    if any(k in text for k in ["pothole", "crater", "road hole", "asphalt"]):
        category = "Pothole"
    elif any(k in text for k in ["road", "crack", "pavement", "street break"]):
        category = "Road Damage"
    elif any(k in text for k in ["garbage", "trash", "waste", "litter", "dump"]):
        if "illegal" in text or "pile" in text:
            category = "Illegal Dumping"
        else:
            category = "Garbage"
    elif any(k in text for k in ["light", "streetlight", "lamp", "dark street"]):
        category = "Streetlight"
    elif any(k in text for k in ["water leak", "pipe burst", "gushing water", "water line"]):
        category = "Water Leakage"
    elif any(k in text for k in ["drain", "clogged drain", "drainage", "overflow"]):
        category = "Drainage"
    elif any(k in text for k in ["sewage", "sewer", "foul smell", "stink"]):
        category = "Sewage"
    elif any(k in text for k in ["traffic light", "signal", "traffic signal"]):
        category = "Traffic Signal"
    elif any(k in text for k in ["bench", "park", "fence", "signboard", "vandalism"]):
        category = "Public Property Damage"

    # Determine severity
    severity = "Medium"
    if any(k in text for k in ["danger", "hazard", "critical", "severe", "accident", "burst", "collapse", "urgent"]):
        severity = "Critical"
    elif any(k in text for k in ["major", "high", "deep", "big", "overflowing", "broken"]):
        severity = "High"
    elif any(k in text for k in ["minor", "small", "slight", "low"]):
        severity = "Low"

    # Priority calculation
    base_scores = {"Low": 30, "Medium": 55, "High": 80, "Critical": 95}
    priority_score = base_scores.get(severity, 50)
    
    safety_risk = severity in ["High", "Critical"] or any(k in text for k in ["hazard", "danger", "risk", "fall"])
    
    dept = DEPARTMENT_MAPPING.get(category, "General Civic Services")
    
    response_times = {
        "Critical": "12-24 hours",
        "High": "24-48 hours",
        "Medium": "3-5 days",
        "Low": "7-10 days"
    }

    return {
        "category": category,
        "severity": severity,
        "priority_score": priority_score,
        "department": dept,
        "summary": f"Reported {category.lower()} issue requiring attention from {dept}.",
        "reasoning": f"Demo Fallback Analysis based on keyword matching: '{category}' detected with {severity} severity.",
        "safety_risk": safety_risk,
        "duplicate_likelihood": 0.05,
        "estimated_response_time": response_times.get(severity, "3-5 days"),
        "visual_findings": "Visual analysis via Demo Fallback mode. " + ("Image evidence provided." if image_provided else "No image attached."),
        "is_fallback": True
    }

def analyze_issue_with_gemini(title: str, description: str, image_bytes: Optional[bytes] = None, mime_type: Optional[str] = None) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return fallback_classification(title, description, image_provided=bool(image_bytes))

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)

        prompt = f"""
You are an expert AI civic infrastructure analysis system.
Analyze this civic issue report and provide a structured JSON assessment.

Title: {title}
Description: {description}

Return strictly a JSON object with the following fields:
{{
  "category": One of {ALLOWED_CATEGORIES},
  "severity": One of {ALLOWED_SEVERITIES},
  "priority_score": Integer between 1 and 100,
  "department": Recommended municipal department,
  "summary": Concise 1-2 sentence summary,
  "reasoning": Explanation of priority and classification,
  "safety_risk": Boolean indicating immediate public hazard,
  "duplicate_likelihood": Float between 0.0 and 1.0,
  "estimated_response_time": e.g. "12-24 hours", "24-48 hours", "3-5 days",
  "visual_findings": Detailed assessment of visual evidence if image exists, or description of reported issue
}}
"""

        contents = []
        if image_bytes and mime_type:
            contents.append(types.Part.from_bytes(data=image_bytes, mime_type=mime_type))
        contents.append(prompt)

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2
            )
        )

        raw_text = response.text.strip()
        data = json.loads(raw_text)

        # Validate structure and sanitize defaults
        category = data.get("category", "Other")
        if category not in ALLOWED_CATEGORIES:
            category = "Other"
            
        severity = data.get("severity", "Medium")
        if severity not in ALLOWED_SEVERITIES:
            severity = "Medium"

        department = data.get("department") or DEPARTMENT_MAPPING.get(category, "General Civic Services")
        
        return {
            "category": category,
            "severity": severity,
            "priority_score": int(data.get("priority_score", 50)),
            "department": department,
            "summary": data.get("summary", title),
            "reasoning": data.get("reasoning", "AI assessment completed."),
            "safety_risk": bool(data.get("safety_risk", False)),
            "duplicate_likelihood": float(data.get("duplicate_likelihood", 0.0)),
            "estimated_response_time": data.get("estimated_response_time", "24-48 hours"),
            "visual_findings": data.get("visual_findings", "AI assessment of reported evidence."),
            "is_fallback": False
        }
    except Exception as e:
        print(f"Gemini API execution error: {e}. Falling back to rule-based analysis.")
        res = fallback_classification(title, description, image_provided=bool(image_bytes))
        res["reasoning"] += f" (Gemini fallback triggered: {str(e)[:100]})"
        return res
