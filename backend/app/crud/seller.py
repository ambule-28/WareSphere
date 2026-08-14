from sqlalchemy.orm import Session
from app.models.seller import Seller

def get_sellers(db: Session):
    return db.query(Seller).all()

def create_seller(db: Session, **data):
    s = Seller(**data)
    db.add(s)
    db.commit()
    db.refresh(s)
    return s
