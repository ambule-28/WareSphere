import sys
import os

# Ensure backend directory is in path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.database import SessionLocal
from app.models.warehouse import Warehouse
from app.models.seller import Seller
from app.models.product import Product
from app.models.inventory import Inventory
from app.models.audit_log import AuditLog

def add_extra_inventory():
    db = SessionLocal()
    try:
        warehouses = db.query(Warehouse).all()
        sellers = db.query(Seller).all()

        if not warehouses or not sellers:
            print("Missing base warehouses or sellers in database.")
            return

        wh_reno = warehouses[0]
        wh_columbus = warehouses[1] if len(warehouses) > 1 else warehouses[0]

        new_products_data = [
            ("WS-JK-2001", "Vintage Leather Biker Jacket", "Jackets", "Unisex", 149.99, ["M", "L", "XL"], ["Black", "Brown"]),
            ("WS-TS-2002", "Graphic Streetwear Tee", "T-Shirts", "Unisex", 34.99, ["S", "M", "L", "XL"], ["Acid Wash", "Black"]),
            ("WS-JG-2003", "Athletic Performance Joggers", "Sportswear", "Men", 44.99, ["M", "L", "XL"], ["Charcoal", "Black"]),
            ("WS-DS-2004", "Oversized Denim Shirt", "Shirts", "Women", 59.99, ["S", "M", "L"], ["Washed Blue", "Vintage Black"]),
        ]

        upc_counter = 2000000001
        added_products = []

        for base_sku, p_name, category, gender, price, sizes, colors in new_products_data:
            seller_choice = sellers[0]
            for color in colors:
                for size in sizes:
                    color_code = color[:3].upper().replace(" ", "")
                    size_code = size.upper().replace(" ", "")
                    variant_sku = f"{base_sku}-{color_code}-{size_code}"
                    upc_str = str(upc_counter)
                    upc_counter += 1

                    p = db.query(Product).filter(Product.sku == variant_sku).first()
                    if not p:
                        p = Product(
                            sku=variant_sku,
                            upc=upc_str,
                            name=f"{p_name} ({color} / {size})",
                            description=f"{p_name} in {color} color, size {size}.",
                            category=category,
                            gender=gender,
                            size=size,
                            color=color,
                            seller_id=seller_choice.id,
                            price=price,
                            weight=0.8,
                            length=35.0,
                            width=25.0,
                            height=5.0,
                            min_threshold=25
                        )
                        db.add(p)
                        db.commit()
                        db.refresh(p)
                    added_products.append(p)

        # Populate stock for newly added products
        bins = ["A-05", "B-14", "C-09", "D-02", "E-11", "F-03"]
        for idx, p in enumerate(added_products):
            for w_idx, w in enumerate([wh_reno, wh_columbus]):
                inv = db.query(Inventory).filter(Inventory.product_id == p.id, Inventory.warehouse_id == w.id).first()
                if not inv:
                    avail = 150 + (idx * 15 + w_idx * 25)
                    res = 15
                    dam = 0
                    bin_loc = bins[(idx + w_idx) % len(bins)]

                    inv = Inventory(
                        product_id=p.id,
                        warehouse_id=w.id,
                        seller_id=p.seller_id,
                        bin_location=bin_loc,
                        reorder_level=25,
                        total_qty=avail + res + dam,
                        available_qty=avail,
                        reserved_qty=res,
                        damaged_qty=dam
                    )
                    db.add(inv)
        
        # Also top up stock on existing critical/low items to show replenished status
        existing_inventories = db.query(Inventory).all()
        for inv in existing_inventories:
            if inv.available_qty < 30:
                inv.available_qty += 50
                inv.total_qty += 50

        db.commit()

        # Add audit log entry
        db.add(AuditLog(
            user="System Admin",
            action="Bulk Stock Addition",
            entity="Inventory",
            entity_id="ALL",
            old_value="Variable",
            new_value="Replenished",
            warehouse="All Hubs",
            meta="Added fresh fashion SKU variants and topped up stock levels"
        ))
        db.commit()

        print(f"Successfully added {len(added_products)} new SKU variants and topped up inventory in database.")
    except Exception as e:
        print(f"Error seeding extra inventory: {e}")
    finally:
        db.close()

if __name__ == '__main__':
    add_extra_inventory()
