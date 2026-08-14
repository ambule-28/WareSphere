from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.db.database import Base

class Inventory(Base):
    __tablename__ = "inventory"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=False)
    bin_location = Column(String, default="A-01")
    reorder_level = Column(Integer, default=50)
    total_qty = Column(Integer, default=0)
    available_qty = Column(Integer, default=0)
    reserved_qty = Column(Integer, default=0)
    picked_qty = Column(Integer, default=0)
    packed_qty = Column(Integer, default=0)
    shipped_qty = Column(Integer, default=0)
    damaged_qty = Column(Integer, default=0)
    returned_qty = Column(Integer, default=0)

    product = relationship("Product")

    __table_args__ = (UniqueConstraint('product_id', 'warehouse_id', 'seller_id', name='uix_inventory'),)
