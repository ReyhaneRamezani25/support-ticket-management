
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.core.security import create_access_token, get_current_user


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# Login Request
class LoginRequest(BaseModel):
    email: str
    password: str


# Change Password Request
class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


# User Information
class UserInfo(BaseModel):
    id: int
    fullName: str
    email: str
    role: str
    is_active: bool


# Login Response
class AuthResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserInfo


# Login Endpoint
@router.post("/login", response_model=AuthResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        User.email == data.email
    ).first()

    if not user or user.password != data.password:

        raise HTTPException(
            status_code=401,
            detail="ایمیل یا رمز عبور اشتباه است"
        )

    if not user.is_active:

        raise HTTPException(
            status_code=403,
            detail="حساب کاربری شما غیرفعال است"
        )

    access_token = create_access_token(user)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "fullName": user.full_name,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active
        }
    }


# Get Current User Endpoint
@router.get("/me", response_model=UserInfo)
def get_me(current_user: User = Depends(get_current_user)):

    return {
        "id": current_user.id,
        "fullName": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": current_user.is_active
    }


# Change Password Endpoint
@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Check current password
    if current_user.password != data.current_password:

        raise HTTPException(
            status_code=400,
            detail="رمز عبور فعلی اشتباه است"
        )

    # Check new password
    if data.current_password == data.new_password:

        raise HTTPException(
            status_code=400,
            detail="رمز عبور جدید باید با رمز فعلی متفاوت باشد"
        )

    # Update password
    current_user.password = data.new_password

    db.commit()

    return {
        "message": "رمز عبور با موفقیت تغییر کرد"
    }
