import sqlite3
from datetime import datetime, timezone


class TranslationMemory:
    """Mémoire de traductions validées, stockée en SQLite."""

    def __init__(self, path: str):
        self._conn = sqlite3.connect(path, check_same_thread=False)
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS translations (
                source_lang TEXT NOT NULL,
                target_lang TEXT NOT NULL,
                source_text TEXT NOT NULL,
                translated_text TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (source_lang, target_lang, source_text)
            )
            """
        )
        self._conn.commit()

    def get(self, text: str, src: str, dst: str) -> str | None:
        row = self._conn.execute(
            "SELECT translated_text FROM translations "
            "WHERE source_lang=? AND target_lang=? AND source_text=?",
            (src, dst, text),
        ).fetchone()
        return row[0] if row else None

    def put(self, text: str, translated: str, src: str, dst: str) -> None:
        now = datetime.now(timezone.utc).isoformat()
        self._conn.execute(
            "INSERT INTO translations (source_lang, target_lang, source_text, translated_text, updated_at) "
            "VALUES (?, ?, ?, ?, ?) "
            "ON CONFLICT(source_lang, target_lang, source_text) DO UPDATE SET "
            "translated_text=excluded.translated_text, updated_at=excluded.updated_at",
            (src, dst, text, translated, now),
        )
        self._conn.commit()