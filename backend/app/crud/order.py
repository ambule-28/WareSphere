from sqlalchemy.orm import Session
from app.models.order import Order

def get_orders(db: Session, warehouse_id: int | None = None):
    query = db.query(Order)
    if warehouse_id:
        query = query.filter(Order.warehouse_id == warehouse_id)
    return query.order_by(Order.created_at.desc()).all()

def get_order_by_id(db: Session, order_id: int):
    return db.query(Order).filter(Order.id == order_id).first()

def create_order(db: Session, order_reference: str, seller_id: int, warehouse_id: int, status: str = "pending", priority: str = "normal", total_items: int = 1, customer_name: str | None = None, tracking_number: str | None = None, carrier: str | None = None):
    order = Order(
        order_reference=order_reference,
        seller_id=seller_id,
        warehouse_id=warehouse_id,
        status=status,
        priority=priority,
        total_items=total_items,
        customer_name=customer_name,
        tracking_number=tracking_number,
        carrier=carrier
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order

def update_order_status(db: Session, order_id: int, status: str):
    order = get_order_by_id(db, order_id)
    if order:
        order.status = status
        db.commit()
        db.refresh(order)
    return order
