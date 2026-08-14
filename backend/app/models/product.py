from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.db.database import Base

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    sku = Column(String, unique=True, index=True, nullable=False)
    upc = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    category = Column(String, nullable=True)
    gender = Column(String, nullable=True, default="Unisex")
    size = Column(String, nullable=True, default="M")
    color = Column(String, nullable=True, default="Black")
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=False)
    price = Column(Float, default=0.0)
    weight = Column(Float, default=0.5)
    length = Column(Float, default=30.0)
    width = Column(Float, default=20.0)
    height = Column(Float, default=5.0)
    min_threshold = Column(Integer, default=50)
    status = Column(String, default="active")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    seller = relationship("Seller")
