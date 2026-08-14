from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.crud.seller import get_sellers, create_seller
from app.schemas.seller import SellerRead, SellerBase
from app.api.deps import get_current_user

router = APIRouter()


@router.get('/', response_model=list[SellerRead])
def list_sellers(db: Session = Depends(get_db), user=Depends(get_current_user)):
    return get_sellers(db)


@router.post('/', response_model=SellerRead)
def add_seller(s: SellerBase, db: Session = Depends(get_db), user=Depends(get_current_user)):
    return create_seller(db, **s.dict())
