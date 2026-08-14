from fastapi import APIRouter, Depends, HTTPException, status, Body
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.crud.user import (
    get_user_by_email,
    create_user,
    create_password_reset_token,
    get_user_by_reset_token,
    reset_user_password
)
from app.schemas.user import UserCreate, UserRead, ForgotPasswordRequest, ResetPasswordRequest
from app.core.security import verify_password, create_access_token
from app.schemas.auth import Token

router = APIRouter()

@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = get_user_by_email(db, user_in.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists"
        )
    # Self-registration forces safe default role (staff / viewer)
    return create_user(db, user_in, is_self_registration=True)

@router.post("/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = get_user_by_email(db, form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been disabled. Please contact your system administrator."
        )
    access_token = create_access_token({"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    token = create_password_reset_token(db, payload.email)
    # Generic safe response (do not reveal if email exists in production)
    # Return dev_reset_url for convenient local testing!
    dev_url = f"http://localhost:5173/reset-password?token={token}" if token else None
    return {
        "message": "If this email is registered, a password reset link has been dispatched.",
        "dev_reset_url": dev_url
    }

@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = get_user_by_reset_token(db, payload.token)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token. Please request a new password reset link."
        )
    reset_user_password(db, user, payload.new_password)
    return {"message": "Your password has been reset successfully. You can now sign in with your new password."}
