
from app import utils, database, models
from sqlalchemy.orm import Session
import sys

def test_hashing():
    print("Testing hashing...")
    pwd = "password123"
    hashed = utils.get_password_hash(pwd)
    print(f"Hash: {hashed}")
    assert utils.verify_password(pwd, hashed)
    print("Hashing OK")

def test_jwt():
    print("Testing JWT...")
    token = utils.create_access_token({"sub": "test@example.com"})
    print(f"Token: {token}")
    print("JWT OK")

def test_db():
    print("Testing DB connection...")
    db = next(database.get_db())
    try:
        user_count = db.query(models.User).count()
        print(f"User count: {user_count}")
    except Exception as e:
        print(f"DB Error: {e}")
        raise
    finally:
        db.close()
    print("DB OK")

if __name__ == "__main__":
    try:
        test_hashing()
        test_jwt()
        test_db()
        print("ALL TESTS PASSED")
    except Exception as e:
        print(f"TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
