import os
import time
from dataclasses import dataclass, field

import africastalking

# Initialisation Africa's Talking
AT_USERNAME = "sandbox"
AT_API_KEY = os.getenv("AT_API_KEY", "")

africastalking.initialize(AT_USERNAME, AT_API_KEY)
sms = africastalking.SMS

CODE_TTL = 5 * 60
MAX_ATTEMPTS = 5
MAX_SENDS = 3
SEND_WINDOW = 10 * 60
DEMO_CODE = "123456"  # garde-le pour le développement sans SMS

USE_REAL_SMS = os.getenv("USE_REAL_SMS", "false").lower() == "true"


@dataclass
class OtpEntry:
    code: str
    expires_at: float
    attempts: int = 0
    sends: list[float] = field(default_factory=list)
    profile: dict | None = None


_store: dict[str, OtpEntry] = {}


def send_code(phone: str, profile: dict | None = None) -> str:
    now = time.time()

    entry = _store.get(phone)
    if entry:
        entry.sends = [t for t in entry.sends if now - t < SEND_WINDOW]
        if len(entry.sends) >= MAX_SENDS:
            raise ValueError("Trop de demandes. Réessaie dans quelques minutes.")
    else:
        entry = OtpEntry(code="", expires_at=0)

    if USE_REAL_SMS:
        code = f"{__import__('random').randint(0, 999999):06d}"
        try:
            sms.send(f"Ton code DPS Minsanté : {code}", [phone])
        except Exception as e:
            print(f"[OTP] Échec envoi SMS : {e}")
            raise ValueError("Impossible d'envoyer le SMS. Réessaie plus tard.")
    else:
        code = DEMO_CODE
        print(f"[OTP] {phone} → code {code} (mode démo)")

    entry.code = code
    entry.expires_at = now + CODE_TTL
    entry.attempts = 0
    entry.sends.append(now)
    if profile is not None:
        entry.profile = profile
    _store[phone] = entry
    return code


def verify_code(phone: str, code: str) -> dict | None:
    entry = _store.get(phone)
    if not entry:
        raise ValueError("Aucun code en attente pour ce numéro.")
    if time.time() > entry.expires_at:
        del _store[phone]
        raise ValueError("Code expiré. Demande un nouveau code.")
    if entry.attempts >= MAX_ATTEMPTS:
        del _store[phone]
        raise ValueError("Trop de tentatives. Demande un nouveau code.")

    entry.attempts += 1
    if code != entry.code:
        raise ValueError("Code incorrect.")

    profile = entry.profile
    del _store[phone]
    return profile