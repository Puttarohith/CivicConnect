from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    role: str
    department_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class IssueCreate(BaseModel):
    title: str
    description: str
    category: Optional[str] = None
    latitude: float
    longitude: float
    address: Optional[str] = None

class AIAnalysisResult(BaseModel):
    category: str
    severity: str
    priority_score: int
    department: str
    summary: str
    reasoning: str
    safety_risk: bool
    duplicate_likelihood: float
    estimated_response_time: str
    visual_findings: str

class IssueStatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None

class IssueAssign(BaseModel):
    official_id: int
    department_id: Optional[int] = None
    notes: Optional[str] = None

class CommentCreate(BaseModel):
    content: str
    is_internal: bool = False

class CommentResponse(BaseModel):
    id: int
    issue_id: int
    user_id: int
    user_name: str
    user_role: str
    content: str
    is_internal: bool
    created_at: datetime

    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    issue_id: Optional[int] = None
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class DepartmentResponse(BaseModel):
    id: int
    name: str
    code: str
    description: Optional[str] = None

    class Config:
        from_attributes = True
