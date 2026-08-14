from pydantic import BaseModel, EmailStr
from typing import Optional

class SellerBase(BaseModel):
    company_name: str
    contact_person: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class SellerRead(SellerBase):
    id: int

    class Config:
        orm_mode = True
