from pydantic import BaseModel, Field
from typing import Optional, List
from app.schemas.product import ProductRead

class InventoryRead(BaseModel):
    id: int
    product_id: int
    warehouse_id: int
    seller_id: int
    bin_location: Optional[str] = "A-01"
    reorder_level: Optional[int] = 50
    total_qty: int
    available_qty: int
    reserved_qty: int
    damaged_qty: int = 0
    product: Optional[ProductRead] = None

    class Config:
        from_attributes = True

class InboundReceiveItem(BaseModel):
    product_id: int
    qty: int
    damaged: int = 0

class InboundReceiveRequest(BaseModel):
    tracking_number: Optional[str] = None
    ticket_number: Optional[str] = None
    seller_id: Optional[int] = None
    warehouse_id: int
    items: List[InboundReceiveItem]
