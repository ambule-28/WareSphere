from sqlalchemy.orm import Session
from app.models.notification import Notification

def get_notifications(db: Session, limit: int = 20):
    return db.query(Notification).order_by(Notification.created_at.desc()).limit(limit).all()

def create_notification(db: Session, title: str, message: str, category: str = "info", link: str | None = None):
    notif = Notification(title=title, message=message, category=category, link=link)
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif

def mark_notification_read(db: Session, notif_id: int):
    n = db.query(Notification).filter(Notification.id == notif_id).first()
    if n:
        n.read = True
        db.commit()
    return n

def mark_all_notifications_read(db: Session):
    db.query(Notification).update({Notification.read: True})
    db.commit()
