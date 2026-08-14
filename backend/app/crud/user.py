from sqlalchemy.orm import Session
from app.models.user import User
from app.models.role import Role
from app.schemas.user import UserCreate
from app.core.security import get_password_hash
import secrets
from datetime import datetime, timedelta, timezone

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()

def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()

def create_user(db: Session, user: UserCreate, is_self_registration: bool = True):
    # Enforce safe default role for self registration (staff=4 or viewer=5)
    role_id = user.role_id
    if is_self_registration or not role_id:
        staff_role = db.query(Role).filter(Role.name == "staff").first()
        role_id = staff_role.id if staff_role else 4

    db_user = User(
        email=user.email,
        full_name=user.full_name,
        phone=user.phone,
        company=user.company,
        hashed_password=get_password_hash(user.password),
        role_id=role_id
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def create_password_reset_token(db: Session, email: str):
    user = get_user_by_email(db, email)
    if not user:
        return None
    token = secrets.token_urlsafe(32)
    user.reset_token = token
    user.reset_token_expires = datetime.now(timezone.utc) + timedelta(hours=1)
    db.commit()
    return token

def get_user_by_reset_token(db: Session, token: str):
    user = db.query(User).filter(User.reset_token == token).first()
    if user and user.reset_token_expires:
        # Check token expiration
        now = datetime.now(timezone.utc)
        if user.reset_token_expires.tzinfo is None:
            user_exp = user.reset_token_expires.replace(tzinfo=timezone.utc)
        else:
            user_exp = user.reset_token_expires
        if user_exp < now:
            return None
    return user

def reset_user_password(db: Session, user: User, new_password: str):
    user.hashed_password = get_password_hash(new_password)
    user.reset_token = None
    user.reset_token_expires = None
    db.commit()
    db.refresh(user)
    return user

def update_user_password(db: Session, user: User, new_password: str):
    user.hashed_password = get_password_hash(new_password)
    db.commit()
    db.refresh(user)
    return user

def update_user_profile(db: Session, user: User, full_name: str | None = None, phone: str | None = None, company: str | None = None):
    if full_name is not None:
        user.full_name = full_name
    if phone is not None:
        user.phone = phone
    if company is not None:
        user.company = company
    db.commit()
    db.refresh(user)
    return user
