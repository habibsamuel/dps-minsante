from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import create_access_token
from app.models.user import User
from app.schemas.user import UserRegister, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])

ROLE_BY_TYPE = {
    "patient": "patient",
    "praticien": "medecin",
    "pharmacie": "pharmacie",
    "fosa": "fosa",
}

def status_for(role: str) -> str:
    return "actif" if role in {"patient", "admin"} else "en_attente"


@router.post("/register/verify", response_model=UserOut)
def verify_and_register(
    payload: UserRegister,
    db: Session = Depends(get_db),
):
    # 1. Vérifier que le numéro n'est pas déjà pris
    existing = db.query(User).filter(User.phone == payload.phone).first()
    if existing:
        raise HTTPException(400, "Un compte existe déjà avec ce numéro.")

    # 2. Dériver le rôle et le statut
    role = ROLE_BY_TYPE.get(payload.type)
    if not role:
        raise HTTPException(400, "Type de compte invalide.")

    status = status_for(role)

    # 3. Créer l'utilisateur
    user = User(
        phone=payload.phone,
        name=payload.name,
        city=payload.city,
        account_type=payload.type,
        role=role,
        status=status,
        profession=payload.profession,
        specialty=payload.specialty,
        structure=payload.structure,
        establishment=payload.establishment,
        fosa_kind=payload.fosaKind,
        address=payload.address,
        license_number=payload.licenseNumber,
        accepted_terms=payload.acceptedTerms,
        accepted_terms_at=datetime.now(timezone.utc) if payload.acceptedTerms else None,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # 4. Générer le token (le front le stocke pour les appels suivants)
    token = create_access_token(user.id, user.role, user.status)

    return user