
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from datetime import datetime
from typing import Literal

from app.database import get_db
from app.models.ticket import Ticket
from app.models.ticket_message import TicketMessage
from app.models.user import User
from app.core.security import get_current_user


router = APIRouter(
    prefix="/api/tickets",
    tags=["Tickets"]
)


# ==================================================
# REQUEST MODELS
# ==================================================

class TicketCreateRequest(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=1)
    priority: Literal["Low", "Medium", "High"] = "Medium"


class TicketMessageCreateRequest(BaseModel):
    message: str = Field(min_length=1)


class TicketStatusUpdateRequest(BaseModel):
    status: Literal[
        "Open",
        "In Progress",
        "Waiting for User",
        "Resolved"
    ]


class AssignTicketRequest(BaseModel):
    assigned_to_id: int


# ==================================================
# RESPONSE MODELS
# ==================================================

class TicketUserResponse(BaseModel):
    id: int
    fullName: str
    email: str
    role: str


class TicketResponse(BaseModel):
    id: int
    title: str
    description: str
    priority: str
    status: str
    created_by_id: int
    assigned_to_id: int | None
    created_by: TicketUserResponse
    assigned_to: TicketUserResponse | None
    created_at: datetime
    updated_at: datetime


class TicketMessageResponse(BaseModel):
    id: int
    ticket_id: int
    sender_id: int
    message: str
    sender: TicketUserResponse
    created_at: datetime


class DashboardStatsResponse(BaseModel):
    total: int
    open: int
    in_progress: int
    waiting_for_user: int
    resolved: int
    unassigned: int


# ==================================================
# HELPER FUNCTIONS
# ==================================================

def serialize_user(user: User | None):

    if user is None:
        return None

    return {
        "id": user.id,
        "fullName": user.full_name,
        "email": user.email,
        "role": user.role
    }


def serialize_ticket(ticket: Ticket, db: Session):

    creator = db.get(User, ticket.created_by_id)

    assigned_agent = None

    if ticket.assigned_to_id is not None:
        assigned_agent = db.get(User, ticket.assigned_to_id)

    return {
        "id": ticket.id,
        "title": ticket.title,
        "description": ticket.description,
        "priority": ticket.priority,
        "status": ticket.status,
        "created_by_id": ticket.created_by_id,
        "assigned_to_id": ticket.assigned_to_id,
        "created_by": serialize_user(creator),
        "assigned_to": serialize_user(assigned_agent),
        "created_at": ticket.created_at,
        "updated_at": ticket.updated_at
    }


def serialize_message(message: TicketMessage, db: Session):

    sender = db.get(User, message.sender_id)

    return {
        "id": message.id,
        "ticket_id": message.ticket_id,
        "sender_id": message.sender_id,
        "message": message.message,
        "sender": serialize_user(sender),
        "created_at": message.created_at
    }


def get_ticket_or_404(ticket_id: int, db: Session):

    ticket = db.query(Ticket).filter(
        Ticket.id == ticket_id
    ).first()

    if not ticket:

        raise HTTPException(
            status_code=404,
            detail="تیکت موردنظر پیدا نشد"
        )

    return ticket


def get_accessible_ticket(
    ticket_id: int,
    current_user: User,
    db: Session
):

    ticket = get_ticket_or_404(ticket_id, db)

    # Employee: Only own tickets
    if current_user.role == "employee":

        if ticket.created_by_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="شما اجازه دسترسی به این تیکت را ندارید"
            )

    # Support Agent: Assigned or unassigned open tickets
    elif current_user.role == "support_agent":

        if ticket.assigned_to_id not in (None, current_user.id):

            raise HTTPException(
                status_code=403,
                detail="این تیکت به کارشناس دیگری اختصاص داده شده است"
            )

        if ticket.assigned_to_id is None and ticket.status != "Open":

            raise HTTPException(
                status_code=403,
                detail="این تیکت در دسترس کارشناسان نیست"
            )

    # Admin: All tickets
    elif current_user.role == "admin":

        pass

    else:

        raise HTTPException(
            status_code=403,
            detail="دسترسی غیرمجاز"
        )

    return ticket


# ==================================================
# 1. CREATE TICKET
# POST /api/tickets
# ==================================================

@router.post(
    "",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED
)
def create_ticket(
    data: TicketCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "employee":

        raise HTTPException(
            status_code=403,
            detail="شما اجازه ثبت تیکت ندارید"
        )

    new_ticket = Ticket(
        title=data.title.strip(),
        description=data.description.strip(),
        priority=data.priority,
        status="Open",
        created_by_id=current_user.id,
        assigned_to_id=None
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return serialize_ticket(new_ticket, db)


# ==================================================
# 2. GET TICKETS
# GET /api/tickets
# ==================================================

@router.get(
    "",
    response_model=list[TicketResponse]
)
def get_tickets(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    query = db.query(Ticket)

    if current_user.role == "employee":

        query = query.filter(
            Ticket.created_by_id == current_user.id
        )

    elif current_user.role == "support_agent":

        query = query.filter(
            or_(
                Ticket.assigned_to_id == current_user.id,
                and_(
                    Ticket.assigned_to_id.is_(None),
                    Ticket.status == "Open"
                )
            )
        )

    elif current_user.role == "admin":

        pass

    else:

        raise HTTPException(
            status_code=403,
            detail="شما اجازه مشاهده تیکت‌ها را ندارید"
        )

    tickets = query.order_by(
        Ticket.created_at.desc()
    ).all()

    return [
        serialize_ticket(ticket, db)
        for ticket in tickets
    ]


# ==================================================
# 3. GET USER RELATED TICKETS
# GET /api/tickets/by-user/{user_id}
# ==================================================

@router.get(
    "/by-user/{user_id}",
    response_model=list[TicketResponse]
)
def get_user_related_tickets(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Only Admin can access this endpoint
    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="فقط مدیر سیستم اجازه مشاهده تیکت‌های سایر کاربران را دارد"
        )

    # Find target user
    target_user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not target_user:

        raise HTTPException(
            status_code=404,
            detail="کاربر موردنظر پیدا نشد"
        )

    # Employee: Get tickets created by this user
    if target_user.role == "employee":

        query = db.query(Ticket).filter(
            Ticket.created_by_id == user_id
        )

    # Support Agent: Get tickets assigned to this agent
    elif target_user.role == "support_agent":

        query = db.query(Ticket).filter(
            Ticket.assigned_to_id == user_id
        )

    else:

        raise HTTPException(
            status_code=400,
            detail="برای این نقش، مشاهده تیکت‌ها از طریق این API امکان‌پذیر نیست"
        )

    tickets = query.order_by(
        Ticket.created_at.desc()
    ).all()

    return [
        serialize_ticket(ticket, db)
        for ticket in tickets
    ]


# ==================================================
# 4. GET TICKET DETAILS
# GET /api/tickets/{ticket_id}
# ==================================================

@router.get(
    "/{ticket_id}",
    response_model=TicketResponse
)
def get_ticket_details(
    ticket_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    ticket = get_accessible_ticket(
        ticket_id,
        current_user,
        db
    )

    return serialize_ticket(ticket, db)


# ==================================================
# 5. GET TICKET MESSAGES
# GET /api/tickets/{ticket_id}/messages
# ==================================================

@router.get(
    "/{ticket_id}/messages",
    response_model=list[TicketMessageResponse]
)
def get_ticket_messages(
    ticket_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    get_accessible_ticket(
        ticket_id,
        current_user,
        db
    )

    messages = db.query(TicketMessage).filter(
        TicketMessage.ticket_id == ticket_id
    ).order_by(
        TicketMessage.created_at.asc()
    ).all()

    return [
        serialize_message(message, db)
        for message in messages
    ]


# ==================================================
# 6. SEND TICKET MESSAGE
# POST /api/tickets/{ticket_id}/messages
# ==================================================

@router.post(
    "/{ticket_id}/messages",
    response_model=TicketMessageResponse,
    status_code=status.HTTP_201_CREATED
)
def send_ticket_message(
    ticket_id: int,
    data: TicketMessageCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    ticket = get_accessible_ticket(
        ticket_id,
        current_user,
        db
    )

    message_text = data.message.strip()

    if not message_text:

        raise HTTPException(
            status_code=400,
            detail="متن پیام نمی‌تواند خالی باشد"
        )

    new_message = TicketMessage(
        ticket_id=ticket.id,
        sender_id=current_user.id,
        message=message_text
    )

    db.add(new_message)

    # Support Agent sends a reply
    if current_user.role == "support_agent":

        if ticket.assigned_to_id is None:
            ticket.assigned_to_id = current_user.id

        ticket.status = "Waiting for User"

    # Employee replies
    elif current_user.role == "employee":

        if ticket.assigned_to_id is None:
            ticket.status = "Open"
        else:
            ticket.status = "In Progress"

    ticket.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(new_message)

    return serialize_message(new_message, db)


# ==================================================
# 7. CLAIM TICKET
# POST /api/tickets/{ticket_id}/claim
# ==================================================

@router.post(
    "/{ticket_id}/claim",
    response_model=TicketResponse
)
def claim_ticket(
    ticket_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "support_agent":

        raise HTTPException(
            status_code=403,
            detail="فقط کارشناسان می‌توانند تیکت را قبول کنند"
        )

    ticket = get_ticket_or_404(ticket_id, db)

    if ticket.status != "Open" or ticket.assigned_to_id is not None:

        raise HTTPException(
            status_code=409,
            detail="این تیکت دیگر در دسترس نیست"
        )

    ticket.assigned_to_id = current_user.id
    ticket.status = "In Progress"
    ticket.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(ticket)

    return serialize_ticket(ticket, db)


# ==================================================
# 8. ASSIGN TICKET
# PATCH /api/tickets/{ticket_id}/assign
# ==================================================

@router.patch(
    "/{ticket_id}/assign",
    response_model=TicketResponse
)
def assign_ticket(
    ticket_id: int,
    data: AssignTicketRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="فقط مدیر سیستم می‌تواند تیکت را اختصاص دهد"
        )

    ticket = get_ticket_or_404(ticket_id, db)

    if ticket.status == "Resolved":

        raise HTTPException(
            status_code=400,
            detail="تیکت حل‌شده قابل تخصیص نیست"
        )

    agent = db.query(User).filter(
        User.id == data.assigned_to_id
    ).first()

    if not agent:

        raise HTTPException(
            status_code=404,
            detail="کارشناس موردنظر پیدا نشد"
        )

    if agent.role != "support_agent" or not agent.is_active:

        raise HTTPException(
            status_code=400,
            detail="کاربر انتخاب‌شده کارشناس فعال نیست"
        )

    ticket.assigned_to_id = agent.id
    ticket.status = "In Progress"
    ticket.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(ticket)

    return serialize_ticket(ticket, db)


# ==================================================
# 9. UPDATE TICKET STATUS
# PATCH /api/tickets/{ticket_id}/status
# ==================================================

@router.patch(
    "/{ticket_id}/status",
    response_model=TicketResponse
)
def update_ticket_status(
    ticket_id: int,
    data: TicketStatusUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role not in ("admin", "support_agent"):

        raise HTTPException(
            status_code=403,
            detail="شما اجازه تغییر وضعیت تیکت را ندارید"
        )

    ticket = get_accessible_ticket(
        ticket_id,
        current_user,
        db
    )

    # Agent can only update assigned tickets
    if current_user.role == "support_agent":

        if ticket.assigned_to_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="ابتدا باید تیکت را به خود اختصاص دهید"
            )

        if data.status == "Open":

            raise HTTPException(
                status_code=400,
                detail="کارشناس اجازه بازگرداندن تیکت به وضعیت Open را ندارد"
            )

    ticket.status = data.status
    ticket.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(ticket)

    return serialize_ticket(ticket, db)


# ==================================================
# 10. DASHBOARD STATISTICS
# GET /api/tickets/dashboard/stats
# ==================================================

@router.get(
    "/dashboard/stats",
    response_model=DashboardStatsResponse
)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    query = db.query(Ticket)

    if current_user.role == "employee":

        query = query.filter(
            Ticket.created_by_id == current_user.id
        )

    elif current_user.role == "support_agent":

        query = query.filter(
            or_(
                Ticket.assigned_to_id == current_user.id,
                and_(
                    Ticket.assigned_to_id.is_(None),
                    Ticket.status == "Open"
                )
            )
        )

    elif current_user.role == "admin":

        pass

    else:

        raise HTTPException(
            status_code=403,
            detail="دسترسی غیرمجاز"
        )

    return {
        "total": query.count(),

        "open": query.filter(
            Ticket.status == "Open"
        ).count(),

        "in_progress": query.filter(
            Ticket.status == "In Progress"
        ).count(),

        "waiting_for_user": query.filter(
            Ticket.status == "Waiting for User"
        ).count(),

        "resolved": query.filter(
            Ticket.status == "Resolved"
        ).count(),

        "unassigned": query.filter(
            Ticket.assigned_to_id.is_(None),
            Ticket.status == "Open"
        ).count()
    }
