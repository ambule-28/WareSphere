from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.crud.notification import get_notifications, mark_notification_read, mark_all_notifications_read

router = APIRouter()

@router.get("/")
def list_notifications(limit: int = 20, db: Session = Depends(get_db), user=Depends(get_current_user)):
    notifs = get_notifications(db, limit=limit)
    res = []
    for n in notifs:
        res.append({
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "category": n.category,
            "link": n.link,
            "read": n.read,
            "created_at": n.created_at.isoformat() if n.created_at else None
        })
    return res

@router.post("/{notif_id}/read")
def read_notification(notif_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    return mark_notification_read(db, notif_id)

@router.post("/read-all")
def read_all_notifications(db: Session = Depends(get_db), user=Depends(get_current_user)):
    mark_all_notifications_read(db)
    return {"status": "ok"}
