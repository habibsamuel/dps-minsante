from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

from app.core.languages import LANGUAGES

MODEL = "facebook/nllb-200-distilled-600M"


class Translator:
    """Charge NLLB une seule fois et traduit entre les 8 langues."""

    def __init__(self):
        self._tok = AutoTokenizer.from_pretrained(MODEL)
        self._model = AutoModelForSeq2SeqLM.from_pretrained(MODEL)

    def translate(self, text: str, src: str, dst: str) -> str:
        if src == dst:
            return text
        if src not in LANGUAGES or dst not in LANGUAGES:
            raise ValueError(f"Langue non supportée : {src} -> {dst}")

        self._tok.src_lang = LANGUAGES[src]["nllb"]
        inputs = self._tok(text, return_tensors="pt")
        out = self._model.generate(
            **inputs,
            forced_bos_token_id=self._tok.convert_tokens_to_ids(LANGUAGES[dst]["nllb"]),
            max_length=256,
        )
        return self._tok.batch_decode(out, skip_special_tokens=True)[0]