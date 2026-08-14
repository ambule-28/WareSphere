import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.database import SessionLocal
from app.models.product import Product
from app.models.warehouse import Warehouse
from app.models.inventory import Inventory
from app.models.audit_log import AuditLog
from app.crud.inventory import create_or_update_inventory, get_inventory_for
from app.schemas.inventory import InboundReceiveRequest, InboundReceiveItem
from app.api.routes.inventory import receive_shipment
from fastapi import HTTPException

def run_tests():
    db = SessionLocal()
    try:
        print("=== 1. Setup Test Product & Warehouse ===")
        prod = db.query(Product).filter(Product.sku == "WS-TS-1001-BLA-S").first()
        if not prod:
            prod = db.query(Product).first()
        print(f"Test Product: ID={prod.id}, SKU={prod.sku}")

        wh = db.query(Warehouse).filter(Warehouse.name.like("%Reno%")).first()
        if not wh:
            wh = db.query(Warehouse).first()
        print(f"Test Warehouse: ID={wh.id}, Name={wh.name}")

        # Record starting inventory state
        inv_before = get_inventory_for(db, prod.id, wh.id)
        start_total = inv_before.total_qty if inv_before else 0
        start_avail = inv_before.available_qty if inv_before else 0
        start_damaged = inv_before.damaged_qty if inv_before else 0
        print(f"Starting inventory for (Prod {prod.id}, WH {wh.id}): Total={start_total}, Available={start_avail}, Damaged={start_damaged}")

        print("\n=== 2. Test Successful Stock Addition (100 received, 9 damaged) ===")
        mock_user = type('User', (), {'full_name': 'Test Admin', 'email': 'test@admin.com'})()
        
        req = InboundReceiveRequest(
            tracking_number=f"TEST-TRK-{os.urandom(4).hex()}",
            ticket_number=f"TEST-TKT-{os.urandom(4).hex()}",
            warehouse_id=wh.id,
            items=[
                InboundReceiveItem(product_id=prod.id, qty=100, damaged=9)
            ]
        )

        res = receive_shipment(payload=req, db=db, user=mock_user)
        print("API Status:", res["status"])
        print("API Message:", res["message"])

        expected_msg = "100 units received successfully — 91 good, 9 damaged."
        assert res["message"] == expected_msg, f"Expected message '{expected_msg}', got '{res['message']}'"
        assert res["total_received"] == 100
        assert res["total_good"] == 91
        assert res["total_damaged"] == 9
        print("[PASS] Success message & totals match expected!")

        # Verify Database Updates
        inv_after = get_inventory_for(db, prod.id, wh.id)
        assert inv_after is not None
        assert inv_after.total_qty == start_total + 100, f"Expected total_qty={start_total + 100}, got {inv_after.total_qty}"
        assert inv_after.available_qty == start_avail + 91, f"Expected available_qty={start_avail + 91}, got {inv_after.available_qty}"
        assert inv_after.damaged_qty == start_damaged + 9, f"Expected damaged_qty={start_damaged + 9}, got {inv_after.damaged_qty}"
        print("[PASS] Database inventory updated correctly without creating duplicates!")

        # Verify Audit Log
        last_log = db.query(AuditLog).order_by(AuditLog.id.desc()).first()
        assert last_log.entity_id == prod.sku
        assert last_log.warehouse == wh.name
        print(f"[PASS] Audit log created: {last_log.action} - {last_log.entity_id} - {last_log.meta}")

        print("\n=== 3. Test Invalid Quantities (qty <= 0, damaged < 0, damaged > qty) ===")
        
        # Case A: qty <= 0
        try:
            req_bad_qty = InboundReceiveRequest(
                warehouse_id=wh.id,
                items=[InboundReceiveItem(product_id=prod.id, qty=0, damaged=0)]
            )
            receive_shipment(payload=req_bad_qty, db=db, user=mock_user)
            assert False, "Should have raised 400 for qty=0"
        except HTTPException as e:
            assert e.status_code == 400
            print("[PASS] Correctly rejected qty=0 with HTTP 400:", e.detail)

        # Case B: damaged < 0
        try:
            req_neg_dam = InboundReceiveRequest(
                warehouse_id=wh.id,
                items=[InboundReceiveItem(product_id=prod.id, qty=50, damaged=-5)]
            )
            receive_shipment(payload=req_neg_dam, db=db, user=mock_user)
            assert False, "Should have raised 400 for negative damaged"
        except HTTPException as e:
            assert e.status_code == 400
            print("[PASS] Correctly rejected damaged < 0 with HTTP 400:", e.detail)

        # Case C: damaged > qty
        try:
            req_excess_dam = InboundReceiveRequest(
                warehouse_id=wh.id,
                items=[InboundReceiveItem(product_id=prod.id, qty=10, damaged=15)]
            )
            receive_shipment(payload=req_excess_dam, db=db, user=mock_user)
            assert False, "Should have raised 400 for damaged > qty"
        except HTTPException as e:
            assert e.status_code == 400
            print("[PASS] Correctly rejected damaged > qty with HTTP 400:", e.detail)

        print("\n=== 4. Test Invalid Warehouse / Product ID (404 Not Found) ===")
        # Invalid Warehouse
        try:
            req_bad_wh = InboundReceiveRequest(
                warehouse_id=99999,
                items=[InboundReceiveItem(product_id=prod.id, qty=10, damaged=0)]
            )
            receive_shipment(payload=req_bad_wh, db=db, user=mock_user)
            assert False, "Should have raised 404 for invalid warehouse"
        except HTTPException as e:
            assert e.status_code == 404
            print("[PASS] Correctly rejected invalid warehouse with HTTP 404:", e.detail)

        # Invalid Product
        try:
            req_bad_prod = InboundReceiveRequest(
                warehouse_id=wh.id,
                items=[InboundReceiveItem(product_id=99999, qty=10, damaged=0)]
            )
            receive_shipment(payload=req_bad_prod, db=db, user=mock_user)
            assert False, "Should have raised 404 for invalid product"
        except HTTPException as e:
            assert e.status_code == 404
            print("[PASS] Correctly rejected invalid product with HTTP 404:", e.detail)

        print("\n=== ALL TESTS PASSED SUCCESSFULLY! ===")

    finally:
        db.close()

if __name__ == '__main__':
    run_tests()
