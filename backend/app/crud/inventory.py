from sqlalchemy.orm import Session
from app.models.inventory import Inventory
from app.models.product import Product
from app.models.warehouse import Warehouse
from app.models.audit_log import AuditLog
from fastapi import HTTPException, status

def get_inventory(db: Session):
    return db.query(Inventory).all()

def get_inventory_for(db: Session, product_id: int, warehouse_id: int):
    """Find existing inventory by product_id and warehouse_id to prevent duplicates."""
    return db.query(Inventory).filter(
        Inventory.product_id == product_id,
        Inventory.warehouse_id == warehouse_id
    ).first()

def create_or_update_inventory(
    db: Session,
    product_id: int,
    warehouse_id: int,
    qty: int,
    damaged: int = 0,
    user_name: str = "System User"
):
    # 1. Validate Product Exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {product_id} not found."
        )

    # 2. Validate Warehouse Exists
    warehouse = db.query(Warehouse).filter(Warehouse.id == warehouse_id).first()
    if not warehouse:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Warehouse with ID {warehouse_id} not found."
        )

    # 3. Validate Quantities
    if qty <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Received quantity must be greater than zero."
        )

    if damaged < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Damaged quantity cannot be negative."
        )

    if damaged > qty:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Damaged quantity ({damaged}) cannot exceed total received quantity ({qty})."
        )

    good_qty = qty - damaged
    seller_id = product.seller_id

    # 4. Check existing inventory by product_id and warehouse_id
    inv = get_inventory_for(db, product_id, warehouse_id)
    old_avail = inv.available_qty if inv else 0

    if not inv:
        inv = Inventory(
            product_id=product_id,
            warehouse_id=warehouse_id,
            seller_id=seller_id,
            bin_location="A-01",
            reorder_level=product.min_threshold or 30,
            total_qty=qty,
            available_qty=good_qty,
            reserved_qty=0,
            damaged_qty=damaged
        )
        db.add(inv)
    else:
        inv.total_qty += qty
        inv.available_qty += good_qty
        inv.damaged_qty += damaged
        if not inv.seller_id:
            inv.seller_id = seller_id

    # 5. Add audit log entry
    audit = AuditLog(
        user=user_name,
        action="Stock Received",
        entity="Inventory",
        entity_id=product.sku,
        old_value=str(old_avail),
        new_value=str(inv.available_qty),
        warehouse=warehouse.name,
        meta=f"{qty} units received ({good_qty} good, {damaged} damaged)"
    )
    db.add(audit)

    return inv
