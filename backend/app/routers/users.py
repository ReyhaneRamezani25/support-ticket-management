
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime
import secrets

from app.database import get_db
from app.models.user import User
from app.models.ticket import Ticket
from app.models.ticket_message import TicketMessage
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
# 1. GET ALL USERS
# GET /api/users
# ==================================================

@router.get(
    "",
    response_model=list[UserResponse]
)
def get_users(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="فقط مدیر سیستم اجازه مشاهده کاربران را دارد"
        )

    users = db.query(User).filter(
        User.is_active == True
    ).order_by(
        User.id.desc()
    ).all()

    return [
        {
            "id": user.id,
            "fullName": user.full_name,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active
        }
        for user in users
    ]


# ==================================================
# 2. GET SUPPORT AGENTS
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
# 3. CREATE USER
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

    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="فقط مدیر سیستم می‌تواند کاربر جدید ایجاد کند"
        )

    full_name = data.full_name.strip()

    if not full_name:

        raise HTTPException(
            status_code=400,
            detail="نام و نام خانوادگی الزامی است"
        )

    email = data.email.strip().lower()

    if "@" not in email:

        raise HTTPException(
            status_code=400,
            detail="فرمت ایمیل معتبر نیست"
        )

    existing_user = db.query(User).filter(
        func.lower(User.email) == email
    ).first()

    if existing_user:

        raise HTTPException(
            status_code=409,
            detail="این ایمیل قبلاً ثبت شده است"
        )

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


# ==================================================
# 4. DELETE USER
# DELETE /api/users/{user_id}
# ==================================================

@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Check Admin Permission
    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="فقط مدیر سیستم می‌تواند کاربران را حذف کند"
        )

    # Find User
    user = db.query(User).filter(
        User.id == user_id,
        User.is_active == True
    ).first()

    if not user:

        raise HTTPException(
            status_code=404,
            detail="کاربر موردنظر پیدا نشد"
        )

    # Prevent Self Deletion
    if user.id == current_user.id:

        raise HTTPException(
            status_code=400,
            detail="امکان حذف حساب کاربری خودتان وجود ندارد"
        )

    # Prevent Deleting Last Active Admin
    if user.role == "admin":

        active_admin_count = db.query(User).filter(
            User.role == "admin",
            User.is_active == True
        ).count()

        if active_admin_count <= 1:

            raise HTTPException(
                status_code=400,
                detail="امکان حذف آخرین مدیر فعال سیستم وجود ندارد"
            )

    try:

        # ------------------------------------------
        # Employee: Delete Their Tickets
        # ------------------------------------------

        if user.role == "employee":

            ticket_ids = [
                row[0]
                for row in db.query(Ticket.id).filter(
                    Ticket.created_by_id == user.id
                ).all()
            ]

            if ticket_ids:

                # Delete Messages Of These Tickets
                db.query(TicketMessage).filter(
                    TicketMessage.ticket_id.in_(ticket_ids)
                ).delete(synchronize_session=False)

                # Delete Employee Tickets
                db.query(Ticket).filter(
                    Ticket.id.in_(ticket_ids)
                ).delete(synchronize_session=False)

        # ------------------------------------------
        # Release Assigned Tickets
        # ------------------------------------------

        assigned_tickets = db.query(Ticket).filter(
            Ticket.assigned_to_id == user.id
        ).all()

        for ticket in assigned_tickets:

            ticket.assigned_to_id = None

            # Do not reopen resolved tickets
            if ticket.status != "Resolved":
                ticket.status = "Open"

            ticket.updated_at = datetime.utcnow()

        # ------------------------------------------
        # Anonymize And Deactivate User
        # ------------------------------------------

        user.full_name = "کاربر حذف‌شده"
        user.email = f"deleted-{user.id}@deleted.local"
        user.password = secrets.token_urlsafe(32)
        user.is_active = False

        db.commit()

    except Exception:

        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="خطا در حذف کاربر"
        )

    return {
        "message": "کاربر با موفقیت حذف شد"
    }
