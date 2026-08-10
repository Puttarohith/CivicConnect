from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from backend.app.database import get_db
from backend.app.models.all_models import (
    User, Issue, IssueImage, Department, IssueStatusHistory, Comment, Notification
)
from backend.app.auth.security import get_current_user
from backend.app.ai.gemini import analyze_issue_with_gemini
from backend.app.services.routing import resolve_department_name
from backend.app.services.duplicate import check_potential_duplicates
from backend.app.services.storage import upload_image_to_supabase

router = APIRouter()

@router.post("")
async def create_issue(
    title: str = Form(...),
    description: str = Form(...),
    category: Optional[str] = Form(None),
    latitude: float = Form(...),
    longitude: float = Form(...),
    address: Optional[str] = Form(None),
    images: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Process first image for AI multimodal inspection if attached
    image_bytes = None
    mime_type = None
    image_urls = []

    if images:
        for img in images:
            if img.filename:
                content = await img.read()
                if not image_bytes:
                    image_bytes = content
                    mime_type = img.content_type or "image/jpeg"
                
                # Upload to Supabase Storage
                pub_url, s_path = upload_image_to_supabase(content, img.filename, img.content_type or "image/jpeg")
                image_urls.append((pub_url, s_path))

    # Perform AI analysis
    ai_res = analyze_issue_with_gemini(title, description, image_bytes, mime_type)

    # Check duplicates against active issues
    existing_issues_query = db.query(Issue).all()
    existing_dict_list = [
        {"id": i.id, "title": i.title, "category": i.category, "status": i.status, "latitude": i.latitude, "longitude": i.longitude}
        for i in existing_issues_query
    ]
    dup_res = check_potential_duplicates(latitude, longitude, ai_res["category"], existing_dict_list)

    final_dup_likelihood = max(ai_res["duplicate_likelihood"], dup_res["duplicate_likelihood"])

    # Resolve Department ID
    dept_name = resolve_department_name(ai_res["category"], override_dept=ai_res.get("department"))
    dept = db.query(Department).filter(Department.name == dept_name).first()

    new_issue = Issue(
        title=title,
        description=description,
        category=ai_res["category"],
        severity=ai_res["severity"],
        priority_score=ai_res["priority_score"],
        status="AI_ANALYZED",
        department_id=dept.id if dept else None,
        reporter_id=current_user.id,
        latitude=latitude,
        longitude=longitude,
        address=address,
        summary=ai_res["summary"],
        reasoning=ai_res["reasoning"],
        safety_risk=ai_res["safety_risk"],
        duplicate_likelihood=final_dup_likelihood,
        estimated_response_time=ai_res["estimated_response_time"],
        visual_findings=ai_res["visual_findings"]
    )
    db.add(new_issue)
    db.commit()
    db.refresh(new_issue)

    # Save images
    for pub_url, s_path in image_urls:
        img_obj = IssueImage(
            issue_id=new_issue.id,
            image_url=pub_url,
            storage_path=s_path
        )
        db.add(img_obj)

    # Save initial status history
    history = IssueStatusHistory(
        issue_id=new_issue.id,
        previous_status=None,
        new_status="AI_ANALYZED",
        updated_by_id=current_user.id,
        notes=f"Issue submitted and classified by AI as {ai_res['category']} ({ai_res['severity']} Severity)."
    )
    db.add(history)

    # Create notification
    notif = Notification(
        user_id=current_user.id,
        title="Issue Report Received & Analyzed",
        message=f"Your issue '{title}' was categorized as {ai_res['category']} with priority score {ai_res['priority_score']}.",
        issue_id=new_issue.id
    )
    db.add(notif)

    db.commit()

    return {
        "message": "Issue created successfully",
        "issue_id": new_issue.id,
        "ai_analysis": ai_res,
        "duplicate_info": dup_res
    }

@router.get("/map")
def get_map_issues(db: Session = Depends(get_db)):
    issues = db.query(Issue).all()
    res = []
    for i in issues:
        res.append({
            "id": i.id,
            "title": i.title,
            "category": i.category,
            "severity": i.severity,
            "priority_score": i.priority_score,
            "status": i.status,
            "latitude": i.latitude,
            "longitude": i.longitude,
            "address": i.address,
            "created_at": i.created_at
        })
    return res

@router.get("")
def get_issues(
    status: Optional[str] = None,
    category: Optional[str] = None,
    department_id: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Issue)
    if status and status != "ALL":
        query = query.filter(Issue.status == status)
    if category and category != "ALL":
        query = query.filter(Issue.category == category)
    if department_id:
        query = query.filter(Issue.department_id == department_id)
    if search:
        query = query.filter((Issue.title.ilike(f"%{search}%")) | (Issue.description.ilike(f"%{search}%")))

    issues = query.order_by(Issue.created_at.desc()).all()
    
    output = []
    for i in issues:
        output.append({
            "id": i.id,
            "title": i.title,
            "description": i.description,
            "category": i.category,
            "severity": i.severity,
            "priority_score": i.priority_score,
            "status": i.status,
            "department_name": i.department.name if i.department else "Unassigned",
            "reporter_name": i.reporter.name if i.reporter else "Anonymous",
            "assigned_official_name": i.assigned_official.name if i.assigned_official else None,
            "latitude": i.latitude,
            "longitude": i.longitude,
            "address": i.address,
            "safety_risk": i.safety_risk,
            "duplicate_likelihood": i.duplicate_likelihood,
            "image_count": len(i.images),
            "created_at": i.created_at,
            "updated_at": i.updated_at
        })
    return output

@router.get("/{issue_id}")
def get_issue_detail(issue_id: int, db: Session = Depends(get_db)):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    images = [img.image_url for img in issue.images]
    history = [{
        "previous_status": h.previous_status,
        "new_status": h.new_status,
        "notes": h.notes,
        "created_at": h.created_at
    } for h in issue.history]

    comments = [{
        "id": c.id,
        "user_id": c.user_id,
        "user_name": c.user.name if c.user else "User",
        "user_role": c.user.role if c.user else "CITIZEN",
        "content": c.content,
        "is_internal": c.is_internal,
        "created_at": c.created_at
    } for c in issue.comments]

    return {
        "id": issue.id,
        "title": issue.title,
        "description": issue.description,
        "category": issue.category,
        "severity": issue.severity,
        "priority_score": issue.priority_score,
        "status": issue.status,
        "department_id": issue.department_id,
        "department_name": issue.department.name if issue.department else "Unassigned",
        "reporter_id": issue.reporter_id,
        "reporter_name": issue.reporter.name if issue.reporter else "Anonymous",
        "assigned_official_id": issue.assigned_official_id,
        "assigned_official_name": issue.assigned_official.name if issue.assigned_official else None,
        "latitude": issue.latitude,
        "longitude": issue.longitude,
        "address": issue.address,
        "summary": issue.summary,
        "reasoning": issue.reasoning,
        "safety_risk": issue.safety_risk,
        "duplicate_likelihood": issue.duplicate_likelihood,
        "estimated_response_time": issue.estimated_response_time,
        "visual_findings": issue.visual_findings,
        "images": images,
        "history": history,
        "comments": comments,
        "created_at": issue.created_at,
        "updated_at": issue.updated_at
    }

@router.post("/{issue_id}/status")
def update_issue_status(
    issue_id: int,
    status_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["OFFICIAL", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Only officials or admins can update issue status")

    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    old_status = issue.status
    new_status = status_data.get("status")
    notes = status_data.get("notes", "")

    issue.status = new_status
    issue.updated_at = datetime.utcnow()

    # Log history
    hist = IssueStatusHistory(
        issue_id=issue.id,
        previous_status=old_status,
        new_status=new_status,
        updated_by_id=current_user.id,
        notes=notes or f"Status changed from {old_status} to {new_status}"
    )
    db.add(hist)

    # Notify reporter
    notif = Notification(
        user_id=issue.reporter_id,
        title=f"Issue Status Updated: {new_status}",
        message=f"Your reported issue '{issue.title}' status changed to {new_status}. Notes: {notes}",
        issue_id=issue.id
    )
    db.add(notif)

    db.commit()
    return {"message": "Status updated successfully", "status": new_status}

@router.post("/{issue_id}/assign")
def assign_issue(
    issue_id: int,
    assign_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["OFFICIAL", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    official_id = assign_data.get("official_id")
    dept_id = assign_data.get("department_id")

    if official_id:
        issue.assigned_official_id = official_id
    if dept_id:
        issue.department_id = dept_id

    old_status = issue.status
    issue.status = "ASSIGNED"
    issue.updated_at = datetime.utcnow()

    hist = IssueStatusHistory(
        issue_id=issue.id,
        previous_status=old_status,
        new_status="ASSIGNED",
        updated_by_id=current_user.id,
        notes=f"Assigned to official #{official_id or 'Auto'}"
    )
    db.add(hist)
    db.commit()
    return {"message": "Issue assigned successfully"}

@router.post("/{issue_id}/comments")
def add_comment(
    issue_id: int,
    comment_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    is_internal = comment_data.get("is_internal", False)
    if is_internal and current_user.role not in ["OFFICIAL", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Citizens cannot post internal notes")

    comment = Comment(
        issue_id=issue.id,
        user_id=current_user.id,
        content=comment_data.get("content", ""),
        is_internal=is_internal
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)

    return {
        "id": comment.id,
        "issue_id": comment.issue_id,
        "user_id": comment.user_id,
        "user_name": current_user.name,
        "user_role": current_user.role,
        "content": comment.content,
        "is_internal": comment.is_internal,
        "created_at": comment.created_at
    }
