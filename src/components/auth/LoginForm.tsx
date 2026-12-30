import { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AuthSub, AuthTitle } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui";
import {
  DEMO_CODE,
  sendOtp,
  verifyOtp,
  type AccountType,
  type RegisterData,
} from "@/lib/auth";
import { ROUTES } from "@/lib/navigation";
import { loadJSON, STORAGE_KEYS } from "@/lib/storage";
import { isBackendConfigured } from "@/lib/supabase";
import { useTriage, type Role } from "@/store";
import { colors, font, space } from "@/theme";

import { ErrorText, Field, InfoNote, OtpInput } from "./fields";
import { LoginLayout } from "./LoginLayout";

const RESEND_DELAY = 30;

const ROLE_BY_TYPE: Record<AccountType, Role> = {
  patient: "patient",
  praticien: "medecin",
  pharmacie: "pharmacie" as Role,
  fosa: "fosa" as Role,
};

type SavedRegistration = RegisterData & { status?: "actif" | "en_attente" };

function routeForRole(role?: string): Href {
  if (role === "medecin" || role === "admin") return "/admin" as Href;
  return "/dashboard" as Href;
}

export function LoginForm() {
  const router = useRouter();
  const { saveProfile } = useTriage();

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [codeError, setCodeError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const normalized = email.trim().toLowerCase();

  /* ---------- Étape 1 : envoyer le code ---------- */
  async function requestCode() {
    setBanner(null);

    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return setEmailError("Adresse email invalide.");
    }

    setBusy(true);

    // Mode démo : on ne peut se connecter qu'avec un compte créé sur cet appareil.
    if (!isBackendConfigured) {
      const saved = await loadJSON<SavedRegistration | null>(
        STORAGE_KEYS.registration,
        null,
      );
      if (!saved || saved.email?.toLowerCase() !== normalized) {
        setBusy(false);
        return setEmailError("Aucun compte trouvé avec cet email.");
      }
    }

    const res = await sendOtp(normalized, { purpose: "login" });
    setBusy(false);
    if (!res.ok) return setBanner(res.message);

    setCode("");
    setCodeError(null);
    setCooldown(RESEND_DELAY);
    setStep("code");
  }

  async function resend() {
    if (cooldown > 0 || busy || !normalized) return;
    setBusy(true);
    const res = await sendOtp(normalized, { purpose: "login" });
    setBusy(false);
    if (!res.ok) return setBanner(res.message);
    setCode("");
    setCodeError(null);
    setCooldown(RESEND_DELAY);
  }

  /* ---------- Étape 2 : vérifier le code ---------- */
  async function submitCode() {
    if (!normalized) return;
    if (code.length < 6) return setCodeError("Saisis les 6 chiffres du code.");

    setBusy(true);
    const res = await verifyOtp(normalized, code, { purpose: "login" });
    if (!res.ok) {
      setBusy(false);
      return setCodeError(res.message);
    }

    const saved = await loadJSON<SavedRegistration | null>(
      STORAGE_KEYS.registration,
      null,
    );

    // Déterminer le rôle : priorité au backend, sinon fallback local en mode démo
    const role: Role =
      (res.user?.role as Role | undefined) ??
      (saved && saved.email?.toLowerCase() === normalized
        ? ROLE_BY_TYPE[saved.type]
        : "patient");

    const status: string | undefined =
      res.user?.status ??
      (saved && saved.email?.toLowerCase() === normalized
        ? saved.status
        : undefined);

    if (saved && saved.email?.toLowerCase() === normalized) {
      saveProfile({
        name: saved.name.trim(),
        email: normalized,
        city: saved.city.trim(),
        role,
      });
    } else {
      saveProfile({
        name: res.user?.name?.trim() || "Mon compte",
        email: normalized,
        city: res.user?.city ?? "",
        role,
      });
    }

    setBusy(false);

    // Pros en attente : on les envoie sur une page neutre (accueil) ou un écran dédié
    if (status === "en_attente") {
      router.replace("/");
      return;
    }

    router.replace(routeForRole(role));
  }

  function next() {
    if (busy) return;
    if (step === "email") requestCode();
    else submitCode();
  }

  function changeEmail() {
    setStep("email");
    setCode("");
    setCodeError(null);
    setBanner(null);
  }

  return (
    <LoginLayout step={step}>
      {step === "email" ? (
        <>
          <AuthTitle>Content de te revoir</AuthTitle>
          <AuthSub>
            Entre ton adresse email. Tu recevras un code de connexion par email.
          </AuthSub>

          <Field
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setEmailError(undefined);
              setBanner(null);
            }}
            placeholder="toi@exemple.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={next}
            error={emailError}
          />

          {emailError?.startsWith("Aucun compte") ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push(ROUTES.register)}
              style={styles.inlineLink}
            >
              <Text style={styles.linkText}>
                Créer un compte avec cet email
              </Text>
            </Pressable>
          ) : null}
        </>
      ) : (
        <>
          <AuthTitle>Saisis le code</AuthTitle>
          <AuthSub>Un code à 6 chiffres a été envoyé par email.</AuthSub>

          <View style={styles.emailBadge}>
            <Ionicons name="mail" size={16} color={colors.primary} />
            <Text style={styles.emailText}>{normalized}</Text>
          </View>

          <OtpInput
            value={code}
            onChange={(v) => {
              setCodeError(null);
              setCode(v);
            }}
            error={Boolean(codeError)}
          />
          {codeError ? (
            <View style={styles.centered}>
              <ErrorText>{codeError}</ErrorText>
            </View>
          ) : null}

          <View style={styles.codeLinks}>
            <Pressable
              accessibilityRole="button"
              disabled={cooldown > 0 || busy}
              onPress={resend}
            >
              <Text style={[styles.linkText, cooldown > 0 && styles.linkOff]}>
                {cooldown > 0
                  ? `Renvoyer le code dans ${cooldown} s`
                  : "Renvoyer le code"}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={changeEmail}>
              <Text style={styles.linkText}>Changer d’email</Text>
            </Pressable>
          </View>

          {!isBackendConfigured ? (
            <InfoNote icon="flask">{`Mode démo : le code est ${DEMO_CODE}.`}</InfoNote>
          ) : null}
        </>
      )}

      {banner ? (
        <View style={styles.banner}>
          <ErrorText>{banner}</ErrorText>
        </View>
      ) : null}

      <View style={styles.action}>
        <Button
          label={step === "email" ? "Recevoir le code" : "Se connecter"}
          onPress={next}
          loading={busy}
          disabled={busy || (step === "code" && code.length < 6)}
        />
      </View>
    </LoginLayout>
  );
}

const styles = StyleSheet.create({
  emailBadge: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  emailText: { ...font.small, fontWeight: "700", color: colors.primary },
  centered: { alignItems: "center" },

  codeLinks: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: space.md,
    marginTop: space.lg,
  },
  inlineLink: { alignSelf: "flex-start", paddingVertical: space.sm },
  linkText: { ...font.small, fontWeight: "700", color: colors.primary },
  linkOff: { color: colors.muted, fontWeight: "500" },

  banner: { marginTop: space.lg },
  action: { marginTop: space.xl },
});
