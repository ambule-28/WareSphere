import time
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.crud.order import get_orders, create_order, update_order_status, get_order_by_id
from app.crud.audit_log import log_event
from app.models.seller import Seller
from app.models.warehouse import Warehouse

router = APIRouter()

@router.get("/")
def list_orders(warehouse_id: int | None = None, db: Session = Depends(get_db), user=Depends(get_current_user)):
    orders = get_orders(db, warehouse_id=warehouse_id)
    res = []
    for o in orders:
        seller = db.query(Seller).filter(Seller.id == o.seller_id).first()
        warehouse = db.query(Warehouse).filter(Warehouse.id == o.warehouse_id).first()
        res.append({
            "id": o.id,
            "order_reference": o.order_reference,
            "seller_id": o.seller_id,
            "seller_name": seller.company_name if seller else f"Seller #{o.seller_id}",
            "warehouse_id": o.warehouse_id,
            "warehouse_name": warehouse.name if warehouse else f"Warehouse #{o.warehouse_id}",
            "status": o.status,
            "priority": o.priority or "normal",
            "total_items": o.total_items or 1,
            "customer_name": o.customer_name or "Acme Direct",
            "tracking_number": o.tracking_number,
            "carrier": o.carrier or "FedEx Express",
            "created_at": o.created_at.isoformat() if o.created_at else None
        })
    return res

@router.post("/")
def add_order(payload: dict = Body(...), db: Session = Depends(get_db), user=Depends(get_current_user)):
    ref = payload.get("order_reference") or f"WF-{int(time.time() * 1000)}"
    seller_id = int(payload.get("seller_id", 1))
    warehouse_id = int(payload.get("warehouse_id", 1))
    priority = payload.get("priority", "normal")
    total_items = int(payload.get("total_items", 1))
    customer_name = payload.get("customer_name", "Valued Customer")
    
    order = create_order(
        db,
        order_reference=ref,
        seller_id=seller_id,
        warehouse_id=warehouse_id,
        priority=priority,
        total_items=total_items,
        customer_name=customer_name
    )
    
    log_event(
        db,
        user=user.full_name or user.email,
        action="Order Created",
        entity="Order",
        entity_id=str(order.id),
        new_value=ref,
        warehouse=f"Warehouse #{warehouse_id}"
    )
    return order

@router.patch("/{order_id}/status")
def patch_order_status(order_id: int, payload: dict = Body(...), db: Session = Depends(get_db), user=Depends(get_current_user)):
    new_status = payload.get("status")
    if not new_status:
        raise HTTPException(status_code=400, detail="Missing status")
    
    order = get_order_by_id(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    old_status = order.status
    updated = update_order_status(db, order_id, new_status)
    
    log_event(
        db,
        user=user.full_name or user.email,
        action="Order Status Updated",
        entity="Order",
        entity_id=str(order_id),
        old_value=old_status,
        new_value=new_status,
        warehouse=f"Warehouse #{order.warehouse_id}"
    )
    return updated
