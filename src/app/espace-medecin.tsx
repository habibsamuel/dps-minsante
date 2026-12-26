import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Badge, Button, Card, Eyebrow, Screen } from "@/components/ui";
import { STATUS_LABEL, type Consultation } from "@/lib/api";
import { useTriage } from "@/store";
import { colors, font, radius, space } from "@/theme";

export default function EspaceMedecinScreen() {
  const router = useRouter();
  const { profile, history } = useTriage();

  if (profile?.role !== "medecin") {
    return (
      <Screen>
        <Card>
          <Eyebrow>Accès réservé</Eyebrow>
          <Text style={styles.title}>Espace professionnel de santé</Text>
          <Text style={styles.text}>
            Cet espace reçoit les demandes des patients et permet de confirmer
            un créneau. Passe ton profil en « Médecin » pour le tester.
          </Text>
          <View style={styles.action}>
            <Button
              label="Activer le profil médecin"
              onPress={() => router.push("/auth")}
            />
          </View>
        </Card>
        <Text style={styles.note}>
          En production, l’accès sera vérifié avec le numéro d’ordre et la pièce
          professionnelle avant activation du compte.
        </Text>
      </Screen>
    );
  }

  const pending = history.filter((item) => item.status === "envoyee").length;
  const urgent = history.filter((item) => item.level === "urgence").length;

  // Tri : urgences d'abord, puis demandes en attente, puis le reste
  const sorted = [...history].sort((a, b) => {
    const rank = (c: Consultation) =>
      c.level === "urgence" ? 0 : c.status === "envoyee" ? 1 : 2;
    return rank(a) - rank(b);
  });

  return (
    <Screen>
      {/* ---- En-tête ---- */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Eyebrow>Espace médecin</Eyebrow>
          <Text style={styles.title}>
            Bonjour, {profile.name.split(" ")[0]}
          </Text>
          <Text style={styles.subtitle}>
            {pending === 0
              ? "Aucune demande en attente pour l’instant."
              : `${pending} demande${pending > 1 ? "s" : ""} à traiter.`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Rafraîchir"
          onPress={() =>
            Alert.alert(
              "Mode démo",
              "Le rafraîchissement sera branché à Supabase Realtime.",
            )
          }
          style={styles.refreshBtn}
        >
          <Ionicons name="refresh" size={20} color={colors.primary} />
        </Pressable>
      </View>

      {/* ---- Statistiques ---- */}
      <View style={styles.stats}>
        <StatCard
          icon="mail-unread-outline"
          value={pending}
          label="À traiter"
          tone={pending > 0 ? "primary" : "neutral"}
        />
        <StatCard
          icon="alert-circle-outline"
          value={urgent}
          label="Urgences"
          tone={urgent > 0 ? "danger" : "neutral"}
        />
        <StatCard
          icon="checkmark-done-outline"
          value={history.length - pending}
          label="Traitées"
          tone="calm"
        />
      </View>

      {/* ---- File d'attente ---- */}
      <View style={styles.sectionRow}>
        <Text style={styles.section}>File d’attente</Text>
        {history.length > 0 ? (
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{history.length}</Text>
          </View>
        ) : null}
      </View>

      {history.length === 0 ? (
        <Card>
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="file-tray-outline"
                size={26}
                color={colors.muted}
              />
            </View>
            <Text style={styles.emptyTitle}>Aucune demande</Text>
            <Text style={styles.text}>
              Les évaluations envoyées par les patients apparaîtront ici avec
              leur niveau de priorité.
            </Text>
          </View>
        </Card>
      ) : (
        sorted.map((item) => <RequestCard key={item.id} consultation={item} />)
      )}
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte statistique                                                  */
/* ------------------------------------------------------------------ */

function StatCard({
  icon,
  value,
  label,
  tone,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  tone: "primary" | "danger" | "calm" | "neutral";
}) {
  // On reste sur les tokens de ton thème ; seuls les tons "danger" et "calm"
  // sont des couleurs sémantiques à confirmer dans ton theme.
  const palette = {
    primary: { bg: colors.primarySoft, fg: colors.primary },
    danger: { bg: "#FDECEA", fg: colors.danger },
    calm: { bg: "#E8F5F0", fg: colors.primary },
    neutral: { bg: colors.sand, fg: colors.muted },
  }[tone];

  return (
    <View style={[styles.stat, { backgroundColor: palette.bg }]}>
      <Ionicons name={icon} size={20} color={palette.fg} />
      <Text style={[styles.statValue, { color: palette.fg }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte de demande                                                   */
/* ------------------------------------------------------------------ */

function RequestCard({ consultation }: { consultation: Consultation }) {
  const priority =
    consultation.level === "urgence"
      ? {
          label: "Priorité élevée",
          tone: "danger" as const,
          color: colors.danger,
        }
      : consultation.level === "consultation"
        ? {
            label: "Avis conseillé",
            tone: "warning" as const,
            color: colors.primary,
          }
        : {
            label: "Surveillance",
            tone: "calm" as const,
            color: colors.primary,
          };

  const isPending = consultation.status === "envoyee";

  return (
    <Card style={styles.card}>
      {/* Barre de priorité à gauche */}
      <View style={[styles.priorityBar, { backgroundColor: priority.color }]} />

      <View style={styles.cardBody}>
        <View style={styles.row}>
          <View style={styles.patientRow}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={16} color={colors.muted} />
            </View>
            <View>
              <Text style={styles.patient}>Patient anonyme</Text>
              <Text style={styles.meta}>
                Demande #{String(consultation.id).slice(0, 6)}
              </Text>
            </View>
          </View>
          <Badge label={priority.label} tone={priority.tone} />
        </View>

        <View style={styles.summaryList}>
          {consultation.summary.slice(0, 3).map((line) => (
            <View key={line} style={styles.summaryRow}>
              <View style={styles.bullet} />
              <Text style={styles.summary}>{line}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footerRow}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isPending ? colors.primary : colors.muted },
              ]}
            />
            <Text style={styles.status}>
              {STATUS_LABEL[consultation.status]}
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voir le détail"
              onPress={() =>
                Alert.alert(
                  "Mode démo",
                  "Le détail de la consultation arrivera bientôt.",
                )
              }
              style={styles.iconBtn}
            >
              <Ionicons name="eye-outline" size={18} color={colors.inkSoft} />
            </Pressable>
            <Button
              label="Confirmer"
              variant="secondary"
              onPress={() =>
                Alert.alert(
                  "Mode démo",
                  "La confirmation et la visio seront branchées à la prochaine étape (Supabase Realtime + Daily).",
                )
              }
            />
          </View>
        </View>
      </View>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  // En-tête
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: space.md,
    marginBottom: space.lg,
  },
  headerText: { flex: 1 },
  title: { ...font.h2, color: colors.ink, marginTop: space.xs },
  subtitle: {
    ...font.small,
    color: colors.inkSoft,
    marginTop: space.xs,
    lineHeight: 20,
  },
  refreshBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },

  // Stats
  stats: { flexDirection: "row", gap: space.sm },
  stat: {
    flex: 1,
    borderRadius: radius.lg,
    padding: space.md,
    gap: 4,
  },
  statValue: { ...font.h1, fontSize: 26, marginTop: 4 },
  statLabel: { ...font.small, fontSize: 12, color: colors.inkSoft },

  // Section
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    marginTop: space.xl,
    marginBottom: space.md,
  },
  section: { ...font.h3, color: colors.ink },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.sand,
  },
  countPillText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.inkSoft,
  },

  // État vide
  empty: { alignItems: "center", paddingVertical: space.lg, gap: space.sm },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
    marginBottom: space.xs,
  },
  emptyTitle: { ...font.body, fontWeight: "700", color: colors.ink },
  text: {
    ...font.small,
    color: colors.inkSoft,
    marginTop: space.sm,
    lineHeight: 20,
    textAlign: "center",
  },

  // Carte demande
  card: {
    marginBottom: space.md,
    padding: 0,
    overflow: "hidden",
  },
  priorityBar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: 4,
  },
  cardBody: { padding: space.lg, paddingLeft: space.lg + 4 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: space.sm,
  },
  patientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
  },
  patient: { ...font.body, fontWeight: "700", color: colors.ink },
  meta: { ...font.small, fontSize: 11, color: colors.muted, marginTop: 2 },

  summaryList: { marginTop: space.md, gap: 6 },
  summaryRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.muted,
    marginTop: 7,
  },
  summary: { ...font.small, color: colors.inkSoft, flex: 1, lineHeight: 19 },

  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: space.md,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    gap: space.sm,
  },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  status: { ...font.small, fontSize: 12, color: colors.muted },

  actions: { flexDirection: "row", alignItems: "center", gap: space.sm },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
  },

  // Accès réservé
  action: { marginTop: space.lg },
  note: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    marginTop: space.lg,
    lineHeight: 17,
  },
});
