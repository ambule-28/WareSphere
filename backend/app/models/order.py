from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from app.db.database import Base

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    order_reference = Column(String, unique=True, index=True, nullable=False)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=False)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    status = Column(String, default="pending")
    priority = Column(String, default="normal")
    total_items = Column(Integer, default=1)
    customer_name = Column(String, nullable=True)
    tracking_number = Column(String, nullable=True)
    carrier = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    seller = relationship("Seller")
    warehouse = relationship("Warehouse")

