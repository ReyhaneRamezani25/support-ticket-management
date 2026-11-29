
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, Field
from typing import Literal

from app.database import get_db
from app.models.user import User
from app.core.security import get_current_user


router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)


# ==================================================
# REQUEST MODELS
# ==================================================

class UserCreateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    password: str = Field(min_length=6, max_length=255)
    role: Literal["employee", "support_agent", "admin"]


# ==================================================
# RESPONSE MODELS
# ==================================================

class UserResponse(BaseModel):
    id: int
    fullName: str
    email: str
    role: str
    is_active: bool


class SupportAgentResponse(BaseModel):
    id: int
    fullName: str
    email: str


# ==================================================
# 1. GET SUPPORT AGENTS
# GET /api/users/support-agents
# ==================================================

@router.get(
    "/support-agents",
    response_model=list[SupportAgentResponse]
)
def get_support_agents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="شما اجازه دسترسی به این بخش را ندارید"
        )

    support_agents = db.query(User).filter(
        User.role == "support_agent",
        User.is_active == True
    ).order_by(
        User.full_name.asc()
    ).all()

    return [
        {
            "id": agent.id,
            "fullName": agent.full_name,
            "email": agent.email
        }
        for agent in support_agents
    ]


# ==================================================
# 2. CREATE USER
# POST /api/users
# ==================================================

@router.post(
    "",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def create_user(
    data: UserCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Check Admin Permission
    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="فقط مدیر سیستم می‌تواند کاربر جدید ایجاد کند"
        )

    # Validate Full Name
    full_name = data.full_name.strip()

    if not full_name:

        raise HTTPException(
            status_code=400,
            detail="نام و نام خانوادگی الزامی است"
        )

    # Validate Email
    email = data.email.strip().lower()

    if "@" not in email:

        raise HTTPException(
            status_code=400,
            detail="فرمت ایمیل معتبر نیست"
        )

    # Check Duplicate Email
    existing_user = db.query(User).filter(
        func.lower(User.email) == email
    ).first()

    if existing_user:

        raise HTTPException(
            status_code=409,
            detail="این ایمیل قبلاً ثبت شده است"
        )

    # Create New User
    new_user = User(
        full_name=full_name,
        email=email,
        password=data.password,
        role=data.role,
        is_active=True
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "id": new_user.id,
        "fullName": new_user.full_name,
        "email": new_user.email,
        "role": new_user.role,
        "is_active": new_user.is_active
    }
