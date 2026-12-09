from datetime import datetime, timedelta, timezone
from jose import jwt
from app.core.config import settings

def create_access_token(user_id: int, role: str, status: str) -> str:
    payload = {
        "sub": str(user_id),
        "role": role,
        "status": status,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")