from sqlalchemy.orm import Session
from app.models.warehouse import Warehouse

def get_warehouses(db: Session):
    return db.query(Warehouse).all()

def create_warehouse(db: Session, name: str, address: str = None):
    w = Warehouse(name=name, address=address)
    db.add(w)
    db.commit()
    db.refresh(w)
    return w
