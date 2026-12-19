from datetime import datetime, timezone

from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import Boolean, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


# =====================================================================
#  Modèle SQLAlchemy
# =====================================================================

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)

    # ---- Identité ----
    email: Mapped[str] = mapped_column(String(160), unique=True, index=True)
    email_verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    phone: Mapped[str | None] = mapped_column(
        String(16), unique=True, index=True, nullable=True
    )
    name: Mapped[str] = mapped_column(String(120))
    city: Mapped[str] = mapped_column(String(80))

    # ---- Type de compte ----
    account_type: Mapped[str] = mapped_column(String(20), index=True)
    role: Mapped[str] = mapped_column(String(20), index=True)
    status: Mapped[str] = mapped_column(String(20), default="actif", index=True)

    # ---- Champs pro (nullable) ----
    profession: Mapped[str | None] = mapped_column(String(40), nullable=True)
    specialty: Mapped[str | None] = mapped_column(String(80), nullable=True)
    structure: Mapped[str | None] = mapped_column(String(120), nullable=True)
    establishment: Mapped[str | None] = mapped_column(String(120), nullable=True)
    fosa_kind: Mapped[str | None] = mapped_column(String(40), nullable=True)
    address: Mapped[str | None] = mapped_column(String(160), nullable=True)
    license_number: Mapped[str | None] = mapped_column(String(80), nullable=True)

    # ---- Consentement ----
    accepted_terms: Mapped[bool] = mapped_column(Boolean, default=False)
    accepted_terms_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # ---- Horodatage ----
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


# =====================================================================
#  Schémas Pydantic (entrée / sortie API)
# =====================================================================

class UserRegister(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=120)
    city: str = Field(min_length=2, max_length=80)
    type: str  # patient | praticien | pharmacie | fosa

    # Champs pro optionnels
    profession: str | None = None
    specialty: str | None = None
    structure: str | None = None
    establishment: str | None = None
    fosaKind: str | None = None
    address: str | None = None
    licenseNumber: str | None = None

    acceptedTerms: bool = False
    phone: str | None = None


class OtpRequest(BaseModel):
    email: EmailStr


class OtpVerify(BaseModel):
    email: EmailStr
    code: str = Field(min_length=6, max_length=6)


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    city: str
    account_type: str
    role: str
    status: str

    class Config:
        from_attributes = True