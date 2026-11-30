// src/lib/translation.ts
import { useEffect, useState } from 'react';

import { useLanguage, type LanguageCode } from './language';
import { loadJSON, saveJSON } from './storage';

const BASE = process.env.EXPO_PUBLIC_TRANSLATE_URL;
export const isTranslateConfigured = Boolean(BASE);

const CACHE_KEY = 'dps.translations.v1';
const MAX_PARALLEL = 2;
const MAX_LENGTH = 1000;
const MAX_ENTRIES = 500;
const TIMEOUT_MS = 30000;

type Entry = { text: string; auto: boolean };
type ApiResult = { translated_text: string; source: 'ia' | 'base' };

const cache = new Map<string, Entry>();
const pending = new Map<string, Promise<Entry>>();
let loaded: Promise<void> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

const keyOf = (text: string, to: LanguageCode) => `${to}|${text.trim()}`;

function ensureLoaded() {
  if (!loaded) {
    loaded = loadJSON<Record<string, Entry>>(CACHE_KEY, {})
      .then((saved) => {
        for (const [k, v] of Object.entries(saved ?? {})) {
          if (!cache.has(k)) cache.set(k, v);
        }
      })
      .catch(() => {});
  }
  return loaded;
}

function persist() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const entries = [...cache].slice(-MAX_ENTRIES);
    saveJSON(CACHE_KEY, Object.fromEntries(entries));
  }, 1000);
}

let running = 0;
const waiting: Array<() => void> = [];

function acquire(): Promise<void> {
  if (running < MAX_PARALLEL) {
    running++;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waiting.push(() => {
      running++;
      resolve();
    });
  });
}

function release() {
  running--;
  waiting.shift()?.();
}

async function fetchTranslation(text: string, to: LanguageCode): Promise<Entry> {
  await acquire();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source_lang: 'fr', target_lang: to }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`Erreur ${res.status}`);
    const data: ApiResult = await res.json();
    return { text: data.translated_text, auto: data.source === 'ia' };
  } finally {
    clearTimeout(timer);
    release();
  }
}

export function peek(text: string, to: LanguageCode): Entry | undefined {
  return cache.get(keyOf(text, to));
}

export async function translate(text: string, to: LanguageCode): Promise<Entry> {
  const original: Entry = { text, auto: false };
  const clean = text.trim();
  if (!clean || to === 'fr' || !isTranslateConfigured || clean.length > MAX_LENGTH) {
    return original;
  }

  await ensureLoaded();
  const key = keyOf(clean, to);

  const hit = cache.get(key);
  if (hit) return hit;

  let job = pending.get(key);
  if (!job) {
    job = fetchTranslation(clean, to)
      .then((entry) => {
        cache.set(key, entry);
        persist();
        return entry;
      })
      .finally(() => pending.delete(key));
    pending.set(key, job);
  }

  try {
    return await job;
  } catch {
    return original;
  }
}

export function useTranslated(text: string) {
  const { language } = useLanguage();
  const code = language.code;

  const [state, setState] = useState(() => ({
    text: (code !== 'fr' && peek(text, code)?.text) || text,
    loading: false,
    auto: false,
  }));

  useEffect(() => {
    if (code === 'fr') {
      setState({ text, loading: false, auto: false });
      return;
    }

    const cached = peek(text, code);
    if (cached) {
      setState({ text: cached.text, loading: false, auto: cached.auto });
      return;
    }

    let cancelled = false;
    setState({ text, loading: true, auto: false });
    translate(text, code).then((entry) => {
      if (!cancelled) setState({ text: entry.text, loading: false, auto: entry.auto });
    });

    return () => {
      cancelled = true;
    };
  }, [text, code]);

  return state;
}