from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, users, warehouses, products, inventory, sellers, stats, orders, ai, audit, notifications
from app.db.database import engine, Base

# Import models so SQLAlchemy knows about them when creating tables
from app.models import role, user, warehouse, seller, product, inventory as inventory_m, shipment, order, audit_log, notification

Base.metadata.create_all(bind=engine)

app = FastAPI(title="WareSphere API", version="2.0")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(users.router, prefix="/api/v1/users", tags=["users"])
app.include_router(warehouses.router, prefix="/api/v1/warehouses", tags=["warehouses"])
app.include_router(products.router, prefix="/api/v1/products", tags=["products"])
app.include_router(inventory.router, prefix="/api/v1/inventory", tags=["inventory"])
app.include_router(sellers.router, prefix="/api/v1/sellers", tags=["sellers"])
app.include_router(stats.router, prefix="/api/v1/stats", tags=["stats"])
app.include_router(orders.router, prefix="/api/v1/orders", tags=["orders"])
app.include_router(ai.router, prefix="/api/v1/ai", tags=["ai"])
app.include_router(audit.router, prefix="/api/v1/audit", tags=["audit"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["notifications"])


@app.get("/")
def read_root():
    return {"message": "WareSphere API"}
