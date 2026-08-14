from app.db.database import SessionLocal
from app.models.user import User

def main():
    db = SessionLocal()
    u = db.query(User).filter(User.email=='admin@whitfield.test').first()
    if not u:
        print('no user found')
        return
    print('user:', u.email)
    print('hashed:', u.hashed_password)

if __name__ == '__main__':
    main()
