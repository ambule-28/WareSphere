from sqlalchemy.orm import Session
from app.models.shipment import Shipment
from datetime import datetime

def get_shipment_by_tracking(db: Session, tracking_number: str):
    if not tracking_number:
        return None
    return db.query(Shipment).filter(Shipment.tracking_number == tracking_number).first()

def create_shipment(db: Session, **data):
    s = Shipment(**data)
    db.add(s)
    db.flush()
    return s

def mark_shipment_received(db: Session, shipment: Shipment):
    shipment.status = "received"
    shipment.received_at = datetime.utcnow()
    db.flush()
    return shipment
