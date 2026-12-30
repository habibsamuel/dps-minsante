/* lib/auth.ts */

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type AccountType = "patient" | "praticien" | "pharmacie" | "fosa";
export type Profession = "medecin" | "infirmier" | "sage_femme";
export type FosaKind = "hopital" | "centre_sante" | "clinique" | "poste_sante";

export type RegisterData = {
  type: AccountType;
  /** Patient / praticien : nom complet. Pharmacie / FOSA : nom du responsable. */
  name: string;
  email: string;
  city: string;
  /** Coordonnées GPS si l'utilisateur a utilisé la géolocalisation. */
  latitude?: number;
  longitude?: number;
  /** Praticien */
  profession?: Profession;
  specialty?: string;
  structure?: string;
  /** Pharmacie / FOSA */
  establishment?: string;
  fosaKind?: FosaKind;
  address?: string;
  /** N° d'ordre (praticien), d'autorisation (pharmacie) ou d'agrément (FOSA). */
  licenseNumber?: string;
  acceptedTerms: boolean;
};

export type Choice<T extends string> = {
  value: T;
  label: string;
  sub?: string;
};

export const ACCOUNT_TYPES: Choice<AccountType>[] = [
  {
    value: "patient",
    label: "Patient",
    sub: "Je cherche des soins et des informations",
  },
  {
    value: "praticien",
    label: "Praticien de santé",
    sub: "Médecin, infirmier, sage-femme",
  },
  {
    value: "pharmacie",
    label: "Pharmacie",
    sub: "Officine ou pharmacie de garde",
  },
  {
    value: "fosa",
    label: "Formation sanitaire",
    sub: "Hôpital, centre de santé, clinique",
  },
];

export const PROFESSIONS: Choice<Profession>[] = [
  { value: "medecin", label: "Médecin" },
  { value: "infirmier", label: "Infirmier(ère)" },
  { value: "sage_femme", label: "Sage-femme" },
];

export const FOSA_KINDS: Choice<FosaKind>[] = [
  { value: "hopital", label: "Hôpital" },
  { value: "centre_sante", label: "Centre de santé" },
  { value: "clinique", label: "Clinique" },
  { value: "poste_sante", label: "Poste de santé" },
];

export const isPro = (type: AccountType) => type !== "patient";

export const LICENSE_LABEL: Record<Exclude<AccountType, "patient">, string> = {
  praticien: "Numéro d’ordre",
  pharmacie: "Numéro d’autorisation",
  fosa: "Numéro d’agrément",
};

/* ------------------------------------------------------------------ */
/*  Validation                                                         */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Vrai si l'email est syntaxiquement valide. */
export function isValidEmail(input: string): boolean {
  return EMAIL_RE.test(input.trim());
}

/**
 * Normalise un numéro camerounais vers le format international sans "+".
 * ex : "6 90 12 34 56" → "237690123456"
 * Retourne "" si le numéro est invalide.
 */
export function normalizePhone(input: string): string {
  const digits = (input ?? "").replace(/\D/g, "");
  if (!digits) return "";

  let local = digits;
  if (local.startsWith("237")) local = local.slice(3);
  if (local.startsWith("0")) local = local.slice(1);

  if (local.length !== 9 || !local.startsWith("6")) return "";
  return `237${local}`;
}

/** Retourne le premier message d'erreur de l'étape « informations », ou null. */
export function validateInfos(f: RegisterData): string | null {
  if (f.name.trim().length < 3) return "Indique ton nom complet.";
  if (!isValidEmail(f.email))
    return "Email invalide. Exemple : toi@exemple.com.";
  if (f.city.trim().length < 2) return "Indique ta ville.";

  if (f.type === "praticien") {
    if (!f.profession) return "Choisis ta profession.";
    if ((f.licenseNumber ?? "").trim().length < 3)
      return "Indique ton numéro d’ordre.";
  }
  if (f.type === "pharmacie" || f.type === "fosa") {
    if ((f.establishment ?? "").trim().length < 2)
      return "Indique le nom de l’établissement.";
    if (f.type === "fosa" && !f.fosaKind)
      return "Choisis le type de formation sanitaire.";
    if ((f.address ?? "").trim().length < 3)
      return "Indique le quartier ou l’adresse.";
    if ((f.licenseNumber ?? "").trim().length < 3) {
      return f.type === "pharmacie"
        ? "Indique le numéro d’autorisation."
        : "Indique le numéro d’agrément.";
    }
  }
  if (!f.acceptedTerms) return "Accepte les conditions pour continuer.";
  return null;
}

/* ------------------------------------------------------------------ */
/*  OTP (email pour inscription ET connexion)                          */
/* ------------------------------------------------------------------ */

export const DEMO_CODE = "123456";

const API = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";

export const isBackendConfigured = Boolean(process.env.EXPO_PUBLIC_API_URL);

type SendResult = { ok: true } | { ok: false; message: string };
type VerifyResult = { ok: true; user?: any } | { ok: false; message: string };

/** Purpose pour la connexion par email (OTP email). */
export type LoginOtpPayload = { purpose: "login" };

/**
 * Transforme une réponse d'erreur FastAPI en chaîne lisible.
 * - detail = string → renvoyé tel quel
 * - detail = tableau (422) → "field : message" par ligne
 */
function extractMessage(data: any, fallback: string): string {
  if (!data) return fallback;
  const detail = data.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    const lines = detail
      .map((d: any) => {
        const field =
          Array.isArray(d?.loc) && d.loc.length > 0
            ? d.loc[d.loc.length - 1]
            : "";
        const msg = d?.msg ?? "Valeur invalide";
        return field ? `${field} : ${msg}` : String(msg);
      })
      .filter(Boolean);
    return lines.length ? lines.join("\n") : fallback;
  }

  return fallback;
}

/**
 * Envoie un code OTP.
 * - Inscription : `sendOtp(email, registerData)` → /v1/auth/register/request-otp
 * - Connexion   : `sendOtp(email, { purpose: 'login' })` → /v1/auth/login/request-otp
 */
export async function sendOtp(
  identifier: string,
  data: RegisterData | LoginOtpPayload,
): Promise<SendResult> {
  const isLogin = typeof data === "object" && "purpose" in data;

  // Mode démo : pas de backend → on simule l'envoi
  if (!isBackendConfigured) {
    console.log(`[DEMO] OTP pour ${identifier} : ${DEMO_CODE}`);
    return { ok: true };
  }

  try {
    if (isLogin) {
      const res = await fetch(`${API}/v1/auth/login/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier.trim().toLowerCase() }),
      });

      if (!res.ok) {
        const j = await res.json().catch(() => null);
        return {
          ok: false,
          message: extractMessage(j, `Erreur ${res.status}`),
        };
      }
      return { ok: true };
    }

    const reg = data as RegisterData;
    const res = await fetch(`${API}/v1/auth/register/request-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: identifier.trim().toLowerCase(),
        name: reg.name.trim(),
        city: reg.city.trim(),
        type: reg.type,
        profession: reg.profession,
        specialty: reg.specialty,
        structure: reg.structure,
        establishment: reg.establishment,
        fosaKind: reg.fosaKind,
        address: reg.address,
        licenseNumber: reg.licenseNumber,
        acceptedTerms: reg.acceptedTerms,
      }),
    });

    if (!res.ok) {
      const j = await res.json().catch(() => null);
      return {
        ok: false,
        message: extractMessage(j, `Erreur ${res.status}`),
      };
    }
    return { ok: true };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? "Réseau indisponible." };
  }
}

/**
 * Vérifie un code OTP.
 * - Inscription : `verifyOtp(email, code)` → /v1/auth/register/verify
 * - Connexion   : `verifyOtp(email, code, { purpose: 'login' })` → /v1/auth/login/verify
 */
export async function verifyOtp(
  identifier: string,
  code: string,
  ctx?: { purpose?: "login" | "register" },
): Promise<VerifyResult> {
  if (!isBackendConfigured) {
    return code === DEMO_CODE
      ? { ok: true }
      : { ok: false, message: "Code incorrect." };
  }

  try {
    const isLogin = ctx?.purpose === "login";
    const endpoint = isLogin
      ? `${API}/v1/auth/login/verify`
      : `${API}/v1/auth/register/verify`;

    const body = { email: identifier.trim().toLowerCase(), code };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const j = await res.json().catch(() => null);
      return {
        ok: false,
        message: extractMessage(j, "Code incorrect ou expiré."),
      };
    }

    const user = await res.json();
    return { ok: true, user };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? "Réseau indisponible." };
  }
}

/* ------------------------------------------------------------------ */
/*  Étapes du formulaire d'inscription                                 */
/* ------------------------------------------------------------------ */

export type FieldErrors = Partial<Record<keyof RegisterData, string>>;
export type StepId = "type" | "identity" | "pro" | "verify";

/** Patient : 3 étapes. Praticien, pharmacie, FOSA : 4 étapes. */
export const stepsFor = (type: AccountType): StepId[] =>
  isPro(type)
    ? ["type", "identity", "pro", "verify"]
    : ["type", "identity", "verify"];

export function stepLabel(id: StepId, type: AccountType): string {
  if (id === "type") return "Profil";
  if (id === "identity") return "Identité";
  if (id === "verify") return "Vérification";
  return type === "praticien" ? "Exercice" : "Établissement";
}

/** Valide une seule étape. `requireTerms` : l'étape juste avant le code email. */
export function validateStep(
  step: StepId,
  f: RegisterData,
  requireTerms: boolean,
): FieldErrors {
  const e: FieldErrors = {};
  const organisation = f.type === "pharmacie" || f.type === "fosa";

  if (step === "identity") {
    if (f.name.trim().length < 3) {
      e.name = organisation
        ? "Indique le nom du responsable."
        : "Indique ton nom complet.";
    }
    if (!isValidEmail(f.email))
      e.email = "Email invalide. Exemple : toi@exemple.com";
    if (f.city.trim().length < 2) e.city = "Indique ta ville.";
  }

  if (step === "pro") {
    if (f.type === "praticien" && !f.profession)
      e.profession = "Choisis ta profession.";
    if (organisation) {
      if ((f.establishment ?? "").trim().length < 2)
        e.establishment = "Indique le nom.";
      if (f.type === "fosa" && !f.fosaKind)
        e.fosaKind = "Choisis le type de formation sanitaire.";
      if ((f.address ?? "").trim().length < 3)
        e.address = "Indique le quartier ou l’adresse.";
    }
    if (isPro(f.type) && (f.licenseNumber ?? "").trim().length < 3) {
      e.licenseNumber = `Indique ton ${LICENSE_LABEL[
        f.type as Exclude<AccountType, "patient">
      ].toLowerCase()}.`;
    }
  }

  if (requireTerms && !f.acceptedTerms)
    e.acceptedTerms = "Accepte les conditions pour continuer.";
  return e;
}
