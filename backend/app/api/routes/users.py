from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.schemas.user import UserRead, ChangePasswordRequest, ProfileUpdateRequest
from app.crud.user import update_user_password, update_user_profile
from app.core.security import verify_password

router = APIRouter()

@router.get("/me", response_model=UserRead)
def read_current_user(current_user = Depends(get_current_user)):
    return current_user

@router.put("/me", response_model=UserRead)
def update_current_user_profile(
    payload: ProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    updated = update_user_profile(
        db,
        current_user,
        full_name=payload.full_name,
        phone=payload.phone,
        company=payload.company
    )
    return updated

@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    if not verify_password(payload.old_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect. Please verify your current password and try again."
        )
    update_user_password(db, current_user, payload.new_password)
    return {"message": "Your password has been changed successfully."}
