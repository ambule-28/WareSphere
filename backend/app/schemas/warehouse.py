from pydantic import BaseModel
from typing import Optional

class WarehouseBase(BaseModel):
    name: str
    address: Optional[str] = None

class WarehouseRead(WarehouseBase):
    id: int

    class Config:
        orm_mode = True
