from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.crud.warehouse import get_warehouses, create_warehouse
from app.schemas.warehouse import WarehouseRead, WarehouseBase
from app.api.deps import get_current_user

router = APIRouter()


@router.get("/", response_model=list[WarehouseRead])
def list_warehouses(db: Session = Depends(get_db), user=Depends(get_current_user)):
    return get_warehouses(db)


@router.post("/", response_model=WarehouseRead)
def add_warehouse(w: WarehouseBase, db: Session = Depends(get_db), user=Depends(get_current_user)):
    return create_warehouse(db, name=w.name, address=w.address)
