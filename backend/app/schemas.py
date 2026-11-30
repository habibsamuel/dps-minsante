from pydantic import BaseModel, Field

class TranslateRequest(BaseModel):
    text: str = Field(max_length=1000)
    source_lang: str   # exemple : "fr"
    target_lang: str   # exemple : "ff"

class TranslateResponse(BaseModel):
    translated_text: str
    source_lang: str
    target_lang: str
    source: str        # "ia" ou "base"

class LanguageInfo(BaseModel):
    code: str
    nom: str