from fastapi import APIRouter, Request, HTTPException

from app.schemas import TranslateRequest, TranslateResponse, LanguageInfo
from app.core.languages import LANGUAGES

router = APIRouter(tags=["translate"])


@router.get("/languages", response_model=list[LanguageInfo])
def list_languages():
    return [{"code": c, "nom": info["nom"]} for c, info in LANGUAGES.items()]


@router.post("/translate", response_model=TranslateResponse)
def translate(body: TranslateRequest, request: Request):
    src, dst = body.source_lang, body.target_lang
    if src not in LANGUAGES:
        raise HTTPException(400, f"Langue source non supportée : {src}")
    if dst not in LANGUAGES:
        raise HTTPException(400, f"Langue cible non supportée : {dst}")

    memoire = request.app.state.memoire
    hit = memoire.get(body.text, src, dst)
    if hit is not None:
        return TranslateResponse(
            translated_text=hit, source_lang=src, target_lang=dst, source="base"
        )

    if src == dst:
        return TranslateResponse(
            translated_text=body.text, source_lang=src, target_lang=dst, source="base"
        )

    translator = request.app.state.translator
    try:
        out = translator.translate(body.text, src, dst)
    except Exception as e:
        raise HTTPException(500, f"Échec de la traduction : {e}")

    return TranslateResponse(
        translated_text=out, source_lang=src, target_lang=dst, source="ia"
    )