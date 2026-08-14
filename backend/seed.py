from app.db.database import SessionLocal, engine, Base
from app.models.role import Role
from app.models.warehouse import Warehouse
from app.models.seller import Seller
from app.models.product import Product
from app.models.inventory import Inventory
from app.models.user import User
from app.models.order import Order
from app.models.shipment import Shipment
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.core.security import get_password_hash
import random

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Roles
        roles = ["super_admin", "admin", "manager", "staff", "viewer"]
        for r in roles:
            if not db.query(Role).filter(Role.name == r).first():
                db.add(Role(name=r))
        db.commit()

        # 2. Fulfillment Centers
        wh_reno = db.query(Warehouse).filter(Warehouse.name == "Reno Fulfillment Center").first()
        if not wh_reno:
            wh_reno = Warehouse(name="Reno Fulfillment Center", address="100 Logistics Blvd", city="Reno", state="NV", country="USA")
            db.add(wh_reno)

        wh_columbus = db.query(Warehouse).filter(Warehouse.name == "Columbus Fulfillment Center").first()
        if not wh_columbus:
            wh_columbus = Warehouse(name="Columbus Fulfillment Center", address="500 Fulfillment Way", city="Columbus", state="OH", country="USA")
            db.add(wh_columbus)
        db.commit()

        warehouses = [wh_reno, wh_columbus]

        # 3. Fashion Sellers / Apparel Brands
        sellers_data = [
            ("Vogue Apparel Co", "Dan Miller", "dan@vogueapparel.test", "+1-800-555-0199"),
            ("Urban Denim Works", "Sarah Connor", "sarah@urbandenim.test", "+1-800-555-0244"),
            ("AeroFit Sportswear", "Marcus Vance", "marcus@aerofit.test", "+1-800-555-0311")
        ]
        for cname, contact, email, phone in sellers_data:
            if not db.query(Seller).filter(Seller.company_name == cname).first():
                db.add(Seller(company_name=cname, contact_person=contact, email=email, phone=phone))
        db.commit()
        sellers = db.query(Seller).all()

        # 4. Fashion Products with Size & Color Variants (15 Product Lines -> 50+ Variant SKUs)
        fashion_products = [
            # 1. Classic Cotton T-Shirt
            ("WS-TS-1001", "Classic Cotton T-Shirt", "T-Shirts", "Unisex", 24.99, ["S", "M", "L", "XL"], ["Black", "White", "Navy"]),
            # 2. Oversized T-Shirt
            ("WS-TS-1002", "Oversized T-Shirt", "T-Shirts", "Unisex", 29.99, ["S", "M", "L", "XL", "XXL"], ["Black", "Beige", "Olive"]),
            # 3. Polo T-Shirt
            ("WS-TS-1003", "Polo T-Shirt", "T-Shirts", "Men", 34.99, ["S", "M", "L", "XL"], ["White", "Navy", "Grey"]),
            # 4. Slim Fit Jeans
            ("WS-JN-1004", "Slim Fit Jeans", "Jeans", "Men", 49.99, ["28", "30", "32", "34", "36"], ["Blue", "Black"]),
            # 5. Cargo Pants
            ("WS-CP-1005", "Cargo Pants", "Pants", "Men", 44.99, ["28", "30", "32", "34", "36"], ["Black", "Olive", "Beige"]),
            # 6. Casual Hoodie
            ("WS-HD-1006", "Casual Hoodie", "Hoodies", "Unisex", 54.99, ["S", "M", "L", "XL", "XXL"], ["Black", "Grey", "Navy"]),
            # 7. Denim Jacket
            ("WS-DJ-1007", "Denim Jacket", "Jackets", "Unisex", 69.99, ["S", "M", "L", "XL"], ["Blue", "Black"]),
            # 8. Casual Shirt
            ("WS-CS-1008", "Casual Shirt", "Shirts", "Men", 39.99, ["S", "M", "L", "XL"], ["White", "Sky Blue", "Black"]),
            # 9. Summer Shorts
            ("WS-SH-1009", "Summer Shorts", "Shorts", "Men", 27.99, ["28", "30", "32", "34", "36"], ["Black", "Khaki", "Navy"]),
            # 10. Sports Track Pants
            ("WS-TP-1010", "Sports Track Pants", "Sportswear", "Unisex", 36.99, ["S", "M", "L", "XL", "XXL"], ["Black", "Grey"]),
            # 11. Women's Crop Top
            ("WS-WT-1011", "Women's Crop Top", "Women's Tops", "Women", 22.99, ["XS", "S", "M", "L"], ["White", "Black", "Pink"]),
            # 12. Women's Oversized Hoodie
            ("WS-WH-1012", "Women's Oversized Hoodie", "Women's Hoodies", "Women", 49.99, ["S", "M", "L", "XL"], ["Beige", "Grey", "Black"]),
            # 13. Women's Denim Jeans
            ("WS-WJ-1013", "Women's Denim Jeans", "Women's Jeans", "Women", 52.99, ["26", "28", "30", "32", "34"], ["Blue", "Black"]),
            # 14. Formal Blazer
            ("WS-BL-1014", "Formal Blazer", "Formal Wear", "Unisex", 89.99, ["S", "M", "L", "XL"], ["Black", "Navy", "Grey"]),
            # 15. Basic Cotton Socks
            ("WS-SK-1015", "Basic Cotton Socks", "Accessories", "Unisex", 9.99, ["Free Size"], ["Black", "White", "Grey"])
        ]

        upc_counter = 1000000001
        for base_sku, p_name, category, gender, price, sizes, colors in fashion_products:
            seller_choice = sellers[0] if "T-Shirt" in p_name or "Shirt" in p_name else (sellers[1] if "Jeans" in p_name or "Jacket" in p_name else sellers[2])
            for color in colors:
                for size in sizes:
                    color_code = color[:3].upper()
                    size_code = size.upper().replace(" ", "")
                    variant_sku = f"{base_sku}-{color_code}-{size_code}"
                    upc_str = str(upc_counter)
                    upc_counter += 1

                    if not db.query(Product).filter(Product.sku == variant_sku).first():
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
                            weight=0.6,
                            length=30.0,
                            width=20.0,
                            height=4.0,
                            min_threshold=30
                        )
                        db.add(p)
        db.commit()

        # 5. Inventory Across Reno & Columbus Warehouses
        all_products = db.query(Product).all()
        bins = ["A-01", "A-12", "B-08", "C-04", "D-15", "E-02", "F-10", "G-06"]

        for idx, p in enumerate(all_products):
            for w_idx, w in enumerate(warehouses):
                if not db.query(Inventory).filter(Inventory.product_id == p.id, Inventory.warehouse_id == w.id).first():
                    # Set realistic varied stock levels (🟢 Healthy, 🟡 Low, 🔴 Critical, ⚠️ Damaged)
                    if "WS-TS-1001-BLK-M" in p.sku and w.name.startswith("Reno"):
                        avail, res, dam, bin_loc = 245, 32, 4, "A-12"
                    elif "WS-JN-1004-BLU-32" in p.sku:
                        avail, res, dam, bin_loc = 12, 4, 0, "B-08" # Low stock
                    elif "WS-HD-1006-GRE-XL" in p.sku:
                        avail, res, dam, bin_loc = 5, 2, 1, "C-04" # Critical stock
                    elif "WS-TS-1002-BLK-L" in p.sku:
                        avail, res, dam, bin_loc = 18, 5, 2, "D-15" # Low stock
                    else:
                        base = 120 + ((idx * 7 + w_idx * 13) % 180)
                        avail = base
                        res = int(base * 0.15)
                        dam = 2 if idx % 5 == 0 else 0
                        bin_loc = bins[(idx + w_idx) % len(bins)]

                    inv = Inventory(
                        product_id=p.id,
                        warehouse_id=w.id,
                        seller_id=p.seller_id,
                        bin_location=bin_loc,
                        reorder_level=30,
                        total_qty=avail + res + dam,
                        available_qty=avail,
                        reserved_qty=res,
                        damaged_qty=dam
                    )
                    db.add(inv)
        db.commit()

        # 6. Fashion Orders
        if not db.query(Order).first():
            fashion_orders = [
                ("#WS-ORD-1001", sellers[0].id, warehouses[0].id, "picking", "urgent", 5, "Sophia Martinez", "FEDEX-9921", "FedEx Express"),
                ("#WS-ORD-1002", sellers[1].id, warehouses[0].id, "pending", "normal", 3, "Ethan Walker", None, "UPS Ground"),
                ("#WS-ORD-1003", sellers[2].id, warehouses[1].id, "reserved", "high", 3, "Olivia Chen", "UPS-8831", "UPS Express"),
                ("#WS-ORD-1004", sellers[0].id, warehouses[0].id, "packed", "normal", 2, "Liam Johnson", "DHL-4412", "DHL Express"),
                ("#WS-ORD-1005", sellers[1].id, warehouses[1].id, "shipped", "normal", 4, "Ava Davis", "FEDEX-1102", "FedEx Ground"),
                ("#WS-ORD-1006", sellers[2].id, warehouses[0].id, "ready", "urgent", 6, "Noah Wilson", "FEDEX-3391", "FedEx Express"),
            ]
            for ref, s_id, w_id, st, prio, items_cnt, cust, trk, carr in fashion_orders:
                o = Order(
                    order_reference=ref,
                    seller_id=s_id,
                    warehouse_id=w_id,
                    status=st,
                    priority=prio,
                    total_items=items_cnt,
                    customer_name=cust,
                    tracking_number=trk,
                    carrier=carr
                )
                db.add(o)
            db.commit()

        # 7. Inbound Receiving Shipments
        if not db.query(Shipment).first():
            db.add(Shipment(tracking_number="TRK-9001", ticket_number="TKT-2048", seller_id=sellers[0].id, warehouse_id=warehouses[0].id, status="in_transit"))
            db.add(Shipment(tracking_number="TRK-9002", ticket_number="TKT-2049", seller_id=sellers[1].id, warehouse_id=warehouses[1].id, status="received"))
            db.commit()

        # 8. Notifications
        if not db.query(Notification).first():
            db.add(Notification(title="Low Stock Alert", message="Black Oversized T-Shirt - Size L is below reorder level.", category="warning", link="/inventory"))
            db.add(Notification(title="Critical Low Stock", message="Blue Slim Fit Jeans - Size 32 has only 12 units remaining.", category="critical", link="/inventory"))
            db.add(Notification(title="Critical Stock", message="Grey Hoodie - Size XL has critical stock (5 units).", category="critical", link="/inventory"))
            db.add(Notification(title="Apparel Receiving Complete", message="New T-Shirt & Denim shipment successfully received in Reno.", category="success", link="/audit-logs"))
            db.commit()

        # 9. Audit Logs
        if not db.query(AuditLog).first():
            db.add(AuditLog(user="Dan Miller", action="Received Inventory", entity="Product", entity_id="WS-TS-1001-BLK-M", old_value="200", new_value="245", warehouse="Reno Fulfillment Center", meta="45 units received from Vogue Apparel"))
            db.add(AuditLog(user="Sarah Connor", action="Size Variant Added", entity="Product", entity_id="WS-JN-1004-BLU-32", old_value="0", new_value="12", warehouse="Reno Fulfillment Center"))
            db.add(AuditLog(user="Rahul Kumar", action="Order Packed", entity="Order", entity_id="#WS-ORD-1001", old_value="picking", new_value="packed", warehouse="Reno Fulfillment Center"))
            db.add(AuditLog(user="Dan Miller", action="Damaged Clothing Reported", entity="Product", entity_id="WS-TS-1001-BLK-M", old_value="0", new_value="4", warehouse="Reno Fulfillment Center"))
            db.commit()

        # 10. Dev Testing Users
        role_super = db.query(Role).filter(Role.name == "super_admin").first()
        role_manager = db.query(Role).filter(Role.name == "manager").first()
        role_staff = db.query(Role).filter(Role.name == "staff").first()
        role_viewer = db.query(Role).filter(Role.name == "viewer").first()

        dev_users = [
            ("superadmin@waresphere.com", "Ayush Ambule", role_super.id, "WareSphere Corp"),
            ("manager@waresphere.com", "Dan Miller", role_manager.id, "Vogue Apparel Co"),
            ("staff@waresphere.com", "Rahul Kumar", role_staff.id, "Reno Fulfillment Center"),
            ("viewer@waresphere.com", "Guest Auditor", role_viewer.id, "Global Fashion Logistics"),
            ("admin@whitfield.test", "Ayush Sharma", role_super.id, "WareSphere Corp")
        ]

        for email, name, r_id, comp in dev_users:
            if not db.query(User).filter(User.email == email).first():
                u = User(
                    email=email,
                    full_name=name,
                    company=comp,
                    hashed_password=get_password_hash("password"),
                    role_id=r_id,
                    warehouse_id=1
                )
                db.add(u)
        db.commit()

        print("WareSphere Clothing & Fashion WMS Seed Complete.")
    finally:
        db.close()

if __name__ == '__main__':
    seed()
