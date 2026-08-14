from pydantic import BaseModel
from typing import Optional

class ProductBase(BaseModel):
    sku: str
    upc: str
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    gender: Optional[str] = "Unisex"
    size: Optional[str] = "M"
    color: Optional[str] = "Black"
    seller_id: int
    price: float = 0.0
    weight: float = 0.5
    length: float = 30.0
    width: float = 20.0
    height: float = 5.0
    min_threshold: int = 50

class ProductRead(ProductBase):
    id: int

    class Config:
        from_attributes = True
