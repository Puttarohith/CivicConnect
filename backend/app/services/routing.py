from typing import Optional

DEPARTMENT_RULES = {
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

def resolve_department_name(category: str, override_dept: Optional[str] = None) -> str:
    if override_dept:
        return override_dept
    return DEPARTMENT_RULES.get(category, "General Civic Services")
