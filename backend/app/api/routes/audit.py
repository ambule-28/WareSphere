from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.crud.audit_log import get_audit_logs

router = APIRouter()

@router.get("/")
def list_audit_logs(limit: int = 50, db: Session = Depends(get_db), user=Depends(get_current_user)):
    logs = get_audit_logs(db, limit=limit)
    res = []
    for l in logs:
        res.append({
            "id": l.id,
            "user": l.user or "System",
            "action": l.action,
            "entity": l.entity,
            "entity_id": l.entity_id,
            "old_value": l.old_value,
            "new_value": l.new_value,
            "warehouse": l.warehouse or "All Warehouses",
            "meta": l.meta,
            "created_at": l.created_at.isoformat() if l.created_at else None
        })
    return res
