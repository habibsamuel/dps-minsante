import os
import random
import time
from dataclasses import dataclass, field

from app.core.mailer import send_otp_email

CODE_TTL = 5 * 60
MAX_ATTEMPTS = 5
MAX_SENDS = 3
SEND_WINDOW = 10 * 60
DEMO_CODE = "123456"

USE_REAL_EMAIL = os.getenv("USE_REAL_EMAIL", "false").lower() == "true"


@dataclass
class OtpEntry:
    code: str
    expires_at: float
    attempts: int = 0
    sends: list[float] = field(default_factory=list)
    payload: dict | None = None  # données d'inscription en attente


_store: dict[str, OtpEntry] = {}


def send_code(email: str, payload: dict | None = None) -> str:
    now = time.time()
    email = email.lower().strip()

    entry = _store.get(email)
    if entry:
        entry.sends = [t for t in entry.sends if now - t < SEND_WINDOW]
        if len(entry.sends) >= MAX_SENDS:
            raise ValueError("Trop de demandes. Réessaie dans quelques minutes.")
    else:
        entry = OtpEntry(code="", expires_at=0)

    if USE_REAL_EMAIL:
        code = f"{random.randint(0, 999999):06d}"
        try:
            send_otp_email(email, code)
        except Exception as e:
            print(f"[OTP] Échec envoi email : {e}")
            raise ValueError("Impossible d'envoyer l'email. Réessaie plus tard.")
    else:
        code = DEMO_CODE
        print(f"[OTP] {email} → code {code} (mode démo)")

    entry.code = code
    entry.expires_at = now + CODE_TTL
    entry.attempts = 0
    entry.sends.append(now)
    if payload is not None:
        entry.payload = payload
    _store[email] = entry
    return code


def verify_code(email: str, code: str) -> dict | None:
    email = email.lower().strip()
    entry = _store.get(email)
    if not entry:
        raise ValueError("Aucun code en attente pour cet email.")
    if time.time() > entry.expires_at:
        del _store[email]
        raise ValueError("Code expiré. Demande un nouveau code.")
    if entry.attempts >= MAX_ATTEMPTS:
        del _store[email]
        raise ValueError("Trop de tentatives. Demande un nouveau code.")

    entry.attempts += 1
    if code != entry.code:
        raise ValueError("Code incorrect.")

    payload = entry.payload
    del _store[email]
    return payload