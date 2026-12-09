from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    # ---- Identifiant ----
    id: Mapped[int] = mapped_column(primary_key=True)

    # ---- Identité (toujours présent) ----
    phone: Mapped[str] = mapped_column(String(16), unique=True, index=True)  # +237XXXXXXXXX
    name: Mapped[str] = mapped_column(String(120))                            # nom complet ou responsable
    city: Mapped[str] = mapped_column(String(80))

    # ---- Type de compte (choix d'inscription) ----
    # patient | praticien | pharmacie | fosa
    account_type: Mapped[str] = mapped_column(String(20), index=True)

    # ---- Rôle applicatif ----
    # patient | medecin | pharmacie | fosa | admin
    role: Mapped[str] = mapped_column(String(20), index=True)

    # ---- Statut ----
    # patient, admin → actif dès la création
    # pros          → en_attente jusqu'à validation DPS
    status: Mapped[str] = mapped_column(String(20), default="actif", index=True)

    # ---- Champs pro (nullable) ----
    profession: Mapped[str | None] = mapped_column(String(40), nullable=True)  # medecin | infirmier | sage-femme
    specialty: Mapped[str | None] = mapped_column(String(80), nullable=True)
    structure: Mapped[str | None] = mapped_column(String(120), nullable=True)

    establishment: Mapped[str | None] = mapped_column(String(120), nullable=True)
    fosa_kind: Mapped[str | None] = mapped_column(String(40), nullable=True)  # hopital | centre | clinique | poste
    address: Mapped[str | None] = mapped_column(String(160), nullable=True)

    # Numéro d'ordre / d'autorisation / d'agrément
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