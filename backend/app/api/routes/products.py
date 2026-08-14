from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.crud.product import create_product, get_products
from app.schemas.product import ProductRead, ProductBase
from app.api.deps import get_current_user

router = APIRouter()


@router.get("/", response_model=list[ProductRead])
def list_products(db: Session = Depends(get_db), user=Depends(get_current_user)):
    return get_products(db)


@router.post("/", response_model=ProductRead)
def add_product(p: ProductBase, db: Session = Depends(get_db), user=Depends(get_current_user)):
    return create_product(db, **p.dict())
