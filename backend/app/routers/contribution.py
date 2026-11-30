import os
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

from app.core.languages import LANGUAGES

router = APIRouter(tags=["contribution"])
ADMIN_KEY = os.getenv("TRANSLATE_ADMIN_KEY", "dev-key")


class ContributionRequest(BaseModel):
    source_text: str
    translated_text: str
    source_lang: str
    target_lang: str


@router.post("/contribute")
def contribute(
    body: ContributionRequest,
    request,
    x_admin_key: str | None = Header(default=None),
):
    if x_admin_key != ADMIN_KEY:
        raise HTTPException(401, "Clé admin invalide")
    if body.source_lang not in LANGUAGES or body.target_lang not in LANGUAGES:
        raise HTTPException(400, "Langue non supportée")

    request.app.state.memoire.put(
        body.source_text, body.translated_text, body.source_lang, body.target_lang
    )
    return {"status": "ok"}