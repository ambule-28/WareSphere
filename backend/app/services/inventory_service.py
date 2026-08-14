from sqlalchemy.orm import Session
from sqlalchemy import select, update
from app.models.inventory import Inventory
from fastapi import HTTPException

def reserve_inventory(db: Session, product_id: int, warehouse_id: int, seller_id: int, qty: int):
    # Acquire row with FOR UPDATE
    inv = db.query(Inventory).with_for_update().filter(Inventory.product_id==product_id, Inventory.warehouse_id==warehouse_id, Inventory.seller_id==seller_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    if inv.available_qty < qty:
        raise HTTPException(status_code=409, detail="Insufficient inventory")
    inv.available_qty -= qty
    inv.reserved_qty += qty
    db.commit()
    db.refresh(inv)
    return inv

def release_reserved(db: Session, inventory_id: int, qty: int):
    inv = db.query(Inventory).get(inventory_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    inv.reserved_qty = max(inv.reserved_qty - qty, 0)
    inv.available_qty += qty
    db.commit()
    db.refresh(inv)
    return inv
