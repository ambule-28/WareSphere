from sqlalchemy.orm import Session
from app.models.product import Product

def create_product(db: Session, **data):
    p = Product(**data)
    db.add(p)
    db.commit()
    db.refresh(p)
    return p

def get_products(db: Session):
    return db.query(Product).all()
