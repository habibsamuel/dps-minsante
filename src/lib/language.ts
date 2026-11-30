// src/lib/language.ts
import { useEffect, useState } from 'react';

import { loadJSON, saveJSON } from './storage';

export type LanguageCode = 'fr' | 'en' | 'ff' | 'ha' | 'ln' | 'ee' | 'bm' | 'yo';

export type Language = {
  code: LanguageCode;
  nom: string;
};

// Liste purement statique : aucune interaction avec le backend pour l'instant.
export const LANGUAGES: Language[] = [
  { code: 'fr', nom: 'Français' },
  { code: 'en', nom: 'English' },
  { code: 'ff', nom: 'Fulfulde' },
  { code: 'ha', nom: 'Hausa' },
  { code: 'ln', nom: 'Lingála' },
  { code: 'ee', nom: 'Eʋegbe' },
  { code: 'bm', nom: 'Bamanankan' },
  { code: 'yo', nom: 'Yorùbá' },
];

const KEY = 'dps.language.v1';
const DEFAULT: LanguageCode = 'fr';

const isLanguageCode = (value: unknown): value is LanguageCode =>
  typeof value === 'string' && LANGUAGES.some((l) => l.code === value);

// Store réactif minimal (même pattern que ton store de triage)
let current: LanguageCode = DEFAULT;
const listeners = new Set<(code: LanguageCode) => void>();

// Chargement initial asynchrone (une seule fois)
loadJSON<LanguageCode>(KEY, DEFAULT).then((saved) => {
  if (isLanguageCode(saved) && saved !== current) {
    current = saved;
    listeners.forEach((l) => l(current));
  }
});

function setLanguageGlobal(code: LanguageCode) {
  if (!isLanguageCode(code) || code === current) return;
  current = code;
  saveJSON(KEY, code);
  listeners.forEach((l) => l(code));
}

export function useLanguage() {
  const [code, setCode] = useState<LanguageCode>(current);

  useEffect(() => {
    const listener = (next: LanguageCode) => setCode(next);
    listeners.add(listener);
    // Si le chargement asynchrone a fini avant le montage du composant
    setCode(current);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const language = LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

  return {
    language,
    setLanguage: (next: LanguageCode) => setLanguageGlobal(next),
  };
}