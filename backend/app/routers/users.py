
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app.models.user import User
from app.core.security import get_current_user


router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)


# Support Agent Response
class SupportAgentResponse(BaseModel):
    id: int
    fullName: str
    email: str


# Get Support Agents
@router.get("/support-agents", response_model=list[SupportAgentResponse])
def get_support_agents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Check Admin Permission
    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="شما اجازه دسترسی به این بخش را ندارید"
        )

    # Get Active Support Agents
    support_agents = db.query(User).filter(
        User.role == "support_agent",
        User.is_active == True
    ).order_by(User.full_name.asc()).all()

    return [
        {
            "id": agent.id,
            "fullName": agent.full_name,
            "email": agent.email
        }
        for agent in support_agents
    ]
