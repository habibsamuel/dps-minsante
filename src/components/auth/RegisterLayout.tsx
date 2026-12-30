import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
    Image,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";

import { font, radius, space } from "@/theme";

const LOGO = require("../../../assets/images/logo.png");
const WIDE_MIN = 820;

type Props = {
  children: React.ReactNode;
  stepLabels: { id: string; label: string }[];
  currentStep: number;
};

export function RegisterLayout({ children, stepLabels, currentStep }: Props) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_MIN;

  return (
    <View style={styles.page}>
      <View style={[styles.wrap, wide && styles.wrapWide]}>
        {/* ============ CARTE GAUCHE ============ */}
        <LinearGradient
          colors={["#0F5C4A", "#0B4A3B"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.side, wide && styles.sideWide]}
        >
          <View style={styles.sideTop}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Accueil — DPS Minsanté"
              onPress={() => router.replace("/")}
              style={styles.logoWrap}
            >
              <Image source={LOGO} style={styles.logo} resizeMode="contain" />
            </Pressable>

            <Text style={styles.sideKicker}>DPS MINSANTÉ</Text>
            <Text style={styles.sideTitle}>
              Rejoignez le réseau{"\n"}
              <Text style={styles.sideTitleAccent}>santé du Cameroun.</Text>
            </Text>
            <Text style={styles.sideText}>
              Orientation, téléconsultation et suivi médical pour tous, partout
              au Cameroun. Créez votre compte en quelques étapes sécurisées.
            </Text>
          </View>

          {/* Stepper vertical */}
          <View style={styles.steps}>
            {stepLabels.map((step, i) => {
              const done = i < currentStep;
              const active = i === currentStep;
              return (
                <View key={step.id} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepDot,
                      (done || active) && styles.stepDotOn,
                    ]}
                  >
                    {done ? (
                      <Ionicons name="checkmark" size={14} color="#0B4A3B" />
                    ) : (
                      <Text
                        style={[styles.stepNum, active && styles.stepNumOn]}
                      >
                        {i + 1}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      (done || active) && styles.stepLabelOn,
                    ]}
                    numberOfLines={1}
                  >
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>

          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/auth/login")}
            style={styles.loginBtn}
          >
            <Text style={styles.loginBtnText}>
              Déjà un compte ? Se connecter
            </Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </Pressable>
        </LinearGradient>

        {/* ============ CARTE DROITE (formulaire) ============ */}
        <View style={[styles.form, wide && styles.formWide]}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: space.md,
  },

  wrap: {
    width: "100%",
    maxWidth: 1200, // ⬅️ augmenté (avant 1040)
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    overflow: "hidden",
    ...Platform.select({
      web: { boxShadow: "0 20px 60px rgba(0,0,0,0.12)" } as any,
      default: { elevation: 6 },
    }),
  },
  wrapWide: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  /* ----- Carte gauche ----- */
  side: {
    padding: space.xl,
    gap: space.xl,
    position: "relative",
    overflow: "hidden",
    width: "100%",
  },
  sideWide: {
    width: 360,
    minWidth: 360,
    maxWidth: 360,
  },
  sideTop: { gap: 12 },
  logoWrap: { alignSelf: "flex-start" },
  logo: { width: 90, height: 40 },
  sideKicker: {
    ...font.small,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "rgba(255,255,255,0.7)",
    marginTop: space.md,
  },
  sideTitle: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  sideTitleAccent: { color: "#7FE0C4" },
  sideText: {
    ...font.small,
    fontSize: 13,
    lineHeight: 20,
    color: "rgba(255,255,255,0.82)",
  },

  /* ----- Stepper vertical ----- */
  steps: { gap: 16 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotOn: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FFFFFF",
  },
  stepNum: { fontSize: 12, fontWeight: "700", color: "rgba(255,255,255,0.6)" },
  stepNumOn: { color: "#0B4A3B" },
  stepLabel: {
    ...font.small,
    fontSize: 13,
    color: "rgba(255,255,255,0.55)",
    flex: 1,
  },
  stepLabelOn: { color: "#FFFFFF", fontWeight: "700" },

  loginBtn: {
    marginTop: "auto",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  loginBtnText: {
    ...font.small,
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  /* ----- Carte droite ----- */
  form: {
    padding: space.xl,
    backgroundColor: "#FFFFFF",
    width: "100%",
  },
  formWide: {
    flex: 1,
    minWidth: 0, // ⬅️ essentiel pour que le flex ne soit pas écrasé
    paddingHorizontal: 48,
    paddingVertical: 40,
  },
});
