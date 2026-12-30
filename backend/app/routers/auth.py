from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import create_access_token
from app.models.user import User, UserRegister, UserOut, OtpRequest, OtpVerify
from app.services import otp as otp_service

router = APIRouter(prefix="/auth", tags=["auth"])

ROLE_BY_TYPE = {
    "patient": "patient",
    "praticien": "medecin",
    "pharmacie": "pharmacie",
    "fosa": "fosa",
}


def status_for(role: str) -> str:
    return "actif" if role in {"patient", "admin"} else "en_attente"


# =====================================================================
#  Inscription
# =====================================================================

@router.post("/register/request-otp")
def request_otp(payload: UserRegister, db: Session = Depends(get_db)):
    """Étape 1 : vérifie l'email, génère un OTP, l'envoie."""
    email = payload.email.lower().strip()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(400, "Un compte existe déjà avec cet email.")

    if payload.type not in ROLE_BY_TYPE:
        raise HTTPException(400, "Type de compte invalide.")

    if not payload.acceptedTerms:
        raise HTTPException(400, "Tu dois accepter les conditions.")

    try:
        otp_service.send_code(email, payload=payload.model_dump())
    except ValueError as e:
        raise HTTPException(429, str(e))

    return {"status": "otp_sent", "email": email}


@router.post("/register/verify", response_model=UserOut)
def verify_and_register(payload: OtpVerify, db: Session = Depends(get_db)):
    """Étape 2 : vérifie l'OTP et crée le compte."""
    email = payload.email.lower().strip()

    try:
        data = otp_service.verify_code(email, payload.code)
    except ValueError as e:
        raise HTTPException(400, str(e))

    if not data:
        raise HTTPException(400, "Session expirée. Recommence l'inscription.")

    # Re-vérifier l'unicité (course condition)
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(400, "Un compte existe déjà avec cet email.")

    role = ROLE_BY_TYPE[data["type"]]
    status = status_for(role)

    user = User(
        email=email,
        email_verified_at=datetime.now(timezone.utc),
        phone=data.get("phone"),
        name=data["name"],
        city=data["city"],
        account_type=data["type"],
        role=role,
        status=status,
        profession=data.get("profession"),
        specialty=data.get("specialty"),
        structure=data.get("structure"),
        establishment=data.get("establishment"),
        fosa_kind=data.get("fosaKind"),
        address=data.get("address"),
        license_number=data.get("licenseNumber"),
        accepted_terms=data["acceptedTerms"],
        accepted_terms_at=(
            datetime.now(timezone.utc) if data["acceptedTerms"] else None
        ),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role, user.status)
    return user


# =====================================================================
#  Connexion
# =====================================================================

@router.post("/login/request-otp")
def login_request_otp(payload: OtpRequest, db: Session = Depends(get_db)):
    """Connexion étape 1 : vérifie que l'email existe en base, puis envoie l'OTP."""
    email = payload.email.lower().strip()

    user = db.query(User).filter(User.email == email).first()
    if not user:
        # Message neutre : on ne révèle pas si l'email existe ou non
        raise HTTPException(400, "Aucun compte trouvé avec cet email.")

    if user.status == "bloque":
        raise HTTPException(403, "Ce compte est bloqué. Contacte le support.")

    try:
        otp_service.send_code(email, payload={"purpose": "login"})
    except ValueError as e:
        raise HTTPException(429, str(e))

    return {"status": "otp_sent", "email": email}


@router.post("/login/verify", response_model=UserOut)
def login_verify(payload: OtpVerify, db: Session = Depends(get_db)):
    """Connexion étape 2 : vérifie l'OTP et renvoie l'utilisateur."""
    email = payload.email.lower().strip()

    try:
        otp_service.verify_code(email, payload.code)
    except ValueError as e:
        raise HTTPException(400, str(e))

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(400, "Aucun compte trouvé avec cet email.")

    return user