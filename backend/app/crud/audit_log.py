from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog

def log_event(db: Session, user: str, action: str, entity: str, entity_id: str | None = None, old_value: str | None = None, new_value: str | None = None, warehouse: str | None = None, meta: str | None = None):
    log = AuditLog(
        user=user,
        action=action,
        entity=entity,
        entity_id=str(entity_id) if entity_id else None,
        old_value=old_value,
        new_value=new_value,
        warehouse=warehouse,
        meta=meta
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log

def get_audit_logs(db: Session, limit: int = 50):
    return db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
