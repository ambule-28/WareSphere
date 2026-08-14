from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.crud.inventory import get_inventory, create_or_update_inventory
from app.crud.shipment import get_shipment_by_tracking, create_shipment, mark_shipment_received
from app.models.warehouse import Warehouse
from app.models.product import Product
from app.schemas.inventory import InboundReceiveRequest

router = APIRouter()


@router.get("/", response_model=list)
def list_inventory(db: Session = Depends(get_db), user=Depends(get_current_user)):
    inv = get_inventory(db)
    return inv


@router.post("/receive")
def receive_shipment(
    payload: InboundReceiveRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    # 1. Validate payload items
    if not payload.items or len(payload.items) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one item must be included in the receiving payload."
        )

    # 2. Validate Target Warehouse Exists upfront
    warehouse = db.query(Warehouse).filter(Warehouse.id == payload.warehouse_id).first()
    if not warehouse:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Warehouse facility with ID {payload.warehouse_id} not found."
        )

    # 3. Validate Idempotency via tracking number if provided
    if payload.tracking_number:
        existing = get_shipment_by_tracking(db, payload.tracking_number)
        if existing and existing.status == "received":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Shipment with tracking number '{payload.tracking_number}' has already been received."
            )

    user_name = getattr(user, "full_name", None) or getattr(user, "email", "System User")

    # 4. Resolve Seller ID from payload or first item's product
    seller_id = payload.seller_id
    if not seller_id or seller_id == 0:
        first_prod = db.query(Product).filter(Product.id == payload.items[0].product_id).first()
        if first_prod:
            seller_id = first_prod.seller_id
        else:
            seller_id = 1

    total_received = 0
    total_good = 0
    total_damaged = 0

    try:
        # Create shipment record
        shipment = create_shipment(
            db,
            tracking_number=payload.tracking_number,
            ticket_number=payload.ticket_number,
            seller_id=seller_id,
            warehouse_id=payload.warehouse_id,
            status="pending"
        )

        for item in payload.items:
            inv = create_or_update_inventory(
                db,
                product_id=item.product_id,
                warehouse_id=payload.warehouse_id,
                qty=item.qty,
                damaged=item.damaged,
                user_name=user_name
            )

            good = item.qty - item.damaged
            total_received += item.qty
            total_good += good
            total_damaged += item.damaged

        mark_shipment_received(db, shipment)
        db.commit()
        db.refresh(shipment)

        return {
            "status": "success",
            "shipment_id": shipment.id,
            "total_received": total_received,
            "total_good": total_good,
            "total_damaged": total_damaged,
            "message": f"{total_received} units received successfully — {total_good} good, {total_damaged} damaged."
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process stock receiving: {str(e)}"
        )
