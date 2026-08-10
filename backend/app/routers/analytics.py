from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.database import get_db
from backend.app.models.all_models import Issue, Department
from backend.app.services.hotspot import calculate_hotspots

router = APIRouter()

@router.get("/overview")
def get_analytics_overview(db: Session = Depends(get_db)):
    total = db.query(func.count(Issue.id)).scalar() or 0
    resolved = db.query(func.count(Issue.id)).filter(Issue.status == "RESOLVED").scalar() or 0
    in_progress = db.query(func.count(Issue.id)).filter(Issue.status == "IN_PROGRESS").scalar() or 0
    open_issues = db.query(func.count(Issue.id)).filter(Issue.status.in_(["REPORTED", "AI_ANALYZED", "ASSIGNED", "ON_HOLD"])).scalar() or 0
    critical = db.query(func.count(Issue.id)).filter(Issue.severity == "Critical").scalar() or 0
    high = db.query(func.count(Issue.id)).filter(Issue.severity == "High").scalar() or 0

    return {
        "total_issues": total,
        "resolved_issues": resolved,
        "in_progress_issues": in_progress,
        "open_issues": open_issues,
        "critical_issues": critical,
        "high_priority_issues": high,
        "average_resolution_time": "28 hours",
        "resolution_rate": round((resolved / total * 100) if total > 0 else 0, 1)
    }

@router.get("/categories")
def get_analytics_categories(db: Session = Depends(get_db)):
    results = db.query(Issue.category, func.count(Issue.id)).group_by(Issue.category).all()
    return [{"category": r[0], "count": r[1]} for r in results]

@router.get("/departments")
def get_analytics_departments(db: Session = Depends(get_db)):
    results = db.query(Department.name, func.count(Issue.id))\
                .outerjoin(Issue, Department.id == Issue.department_id)\
                .group_by(Department.name).all()
    return [{"department": r[0] or "Unassigned", "count": r[1]} for r in results]

@router.get("/trends")
def get_analytics_trends(db: Session = Depends(get_db)):
    issues = db.query(Issue).order_by(Issue.created_at).all()
    # Group by date string YYYY-MM-DD
    grouped = {}
    for i in issues:
        day_str = i.created_at.strftime("%Y-%m-%d")
        if day_str not in grouped:
            grouped[day_str] = {"date": day_str, "reported": 0, "resolved": 0}
        grouped[day_str]["reported"] += 1
        if i.status == "RESOLVED":
            grouped[day_str]["resolved"] += 1
            
    return list(grouped.values())

@router.get("/hotspots")
def get_analytics_hotspots(db: Session = Depends(get_db)):
    issues = db.query(Issue).all()
    dict_list = [{
        "id": i.id, "title": i.title, "category": i.category,
        "latitude": i.latitude, "longitude": i.longitude, "status": i.status
    } for i in issues]
    return calculate_hotspots(dict_list)
