import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View
} from "react-native";

import { Master } from "@/components/layout";
import { T } from "@/components/ui/T";
import type { IconName } from "@/lib/navigation";
import { ARTICLES } from "@/lib/sante";
import { questions } from "@/lib/triage";
import { useTriage } from "@/store";
import { colors, font, radius, space } from "@/theme";

const BOLD = "Comfortaa_700Bold";
const WHITE = "#FFFFFF";

const PRO = {
  icon: "medkit",
  headline: "Le réseau santé, sous contrôle.",
  lede: "Suivez les indicateurs, validez les comptes pros et publiez les campagnes.",
} as const;

const ROLES = {
  patient: {
    label: "Patient",
    icon: "person",
    headline: "Comment te sens-tu aujourd’hui ?",
    lede: "Quelques questions courtes pour t’orienter vers le bon soin.",
  },
  medecin: { label: "Médecin", ...PRO },
  admin: { label: "Admin", ...PRO },
  pharmacie: {
    label: "Pharmacie",
    icon: "medical",
    headline: "Votre officine, connectée.",
    lede: "Recevez les orientations patients et signalez les disponibilités.",
  },
  fosa: {
    label: "FOSA",
    icon: "business",
    headline: "Votre formation sanitaire, visible.",
    lede: "Recevez les patients orientés et publiez vos services.",
  },
} as const;

const POLES = [
  {
    icon: "nutrition",
    title: "Alimentation et nutrition",
    color: colors.accent,
    text: "Promouvoir une alimentation saine et suivre l’état nutritionnel de la population.",
  },
  {
    icon: "water",
    title: "Hygiène et assainissement",
    color: colors.primary,
    text: "Promouvoir l’hygiène et un cadre de vie sain, avec les administrations concernées.",
  },
  {
    icon: "people",
    title: "Prévention et action communautaire",
    color: colors.warning,
    text: "Prévenir les maladies et impliquer les communautés dans leur santé.",
  },
  {
    icon: "happy",
    title: "Santé mentale",
    color: colors.danger,
    text: "Promouvoir la santé mentale et définir les stratégies de dépistage précoce.",
  },
] as const;

const GESTES = [
  { icon: "hand-left", text: "Lave-toi les mains à l’eau et au savon" },
  { icon: "water", text: "Bois une eau potable" },
  { icon: "bed", text: "Dors sous une moustiquaire" },
  { icon: "walk", text: "Bouge chaque jour" },
] as const;

const STEPS = [
  {
    title: "Tu réponds",
    text: "Symptômes, durée, intensité",
    icon: "chatbox-ellipses",
    tint: colors.primary,
  },
  {
    title: "On évalue",
    text: "Vert, orange ou rouge",
    icon: "pulse",
    tint: colors.warning,
  },
  {
    title: "Tu es orienté",
    text: "Vers le bon médecin",
    icon: "navigate",
    tint: colors.accent,
  },
] as const;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
}

export default function HomeScreen() {
  const router = useRouter();
  const { profile, history, result } = useTriage();
  const isWide = useWindowDimensions().width >= 1000;

  const firstName = profile?.name?.trim().split(" ")[0];
  const role = ROLES[profile?.role as keyof typeof ROLES] ?? ROLES.patient;
  const pending = history.filter((h) => h.status === "envoyee").length;
  const urgent = result?.level === "urgence";

  return (
    <Master>
      <View style={s.container}>
        <View style={s.topRow}>
          <View style={s.brand}>
            <View style={s.logo} />
            <View style={s.flex}>
              <T style={s.brandName}>DPS Minsanté</T>
              <T style={s.small}>Promotion de la Santé</T>
            </View>
          </View>
          {profile ? (
            <View style={s.badge}>
              <Ionicons name={role.icon} size={13} color={colors.primary} />
              <T style={s.badgeText}>{role.label}</T>
            </View>
          ) : null}
        </View>
        <T style={s.headline}>
          {`${greeting()}${firstName ? `, ${firstName}` : ""}. ${role.headline}`}
        </T>
        <T style={s.lede}>{role.lede}</T>

        {result && result.level !== "surveillance" ? (
          <Pressable
            onPress={() => router.push("/resultat")}
            style={[
              s.banner,
              {
                backgroundColor: urgent
                  ? colors.dangerSoft
                  : colors.warningSoft,
                borderLeftColor: urgent ? colors.danger : colors.warning,
              },
            ]}
          >
            <T style={s.bannerText}>
              {urgent
                ? "Ton évaluation précédente indiquait une urgence. Reprends le parcours."
                : "Ton évaluation suggère un avis médical. Reprends le parcours."}
            </T>
            <Ionicons name="chevron-forward" size={16} color={colors.ink} />
          </Pressable>
        ) : null}

        <View style={[s.hgrid, isWide && s.hgridWide]}>
          <View style={[s.hero, isWide && { flex: 3 }]}>
            <Frieze />
            <View style={s.heroBody}>
              <T style={s.heroTitle}>{"Faire le point\nen 2 minutes"}</T>
              <T style={s.heroText}>
                {`Pré-consultation en ${questions.length} questions. Aucun compte requis pour commencer.`}
              </T>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/triage")}
                style={({ pressed }) => [s.cta, pressed && s.pressed]}
              >
                <T style={s.ctaText}>Commencer l’évaluation</T>
                <View style={s.ctaArrow}>
                  <Ionicons name="arrow-forward" size={18} color={WHITE} />
                </View>
              </Pressable>
              <T style={s.heroNote}>
                Ce n’est pas un diagnostic. En cas de danger immédiat, va au
                centre de santé le plus proche.
              </T>
            </View>
          </View>

          <View style={[s.grid, isWide && { flex: 2 }]}>
            <Tile
              icon="people"
              label="Médecins"
              sub="Trouver un praticien"
              bg={colors.accentSoft}
              tint={colors.accent}
              corner="borderTopRightRadius"
              onPress={() => router.push("/medecins")}
            />
            <Tile
              icon="leaf"
              label="Éducation & Prévention"
              sub="Articles et fiches"
              bg={colors.primarySoft}
              tint={colors.primary}
              corner="borderTopLeftRadius"
              onPress={() => router.push("/sante")}
            />
            <Tile
              icon="chatbubbles"
              label="Communauté"
              sub="Échanger avec d’autres"
              bg={colors.sandDeep}
              tint={colors.ink}
              corner="borderBottomRightRadius"
              onPress={() => router.push("/communaute")}
            />
            <Tile
              icon="document-text"
              label="Mes demandes"
              sub={
                pending > 0
                  ? `${pending} en attente`
                  : "Suivre une consultation"
              }
              bg={colors.surface}
              tint={pending > 0 ? colors.accent : colors.inkSoft}
              corner="borderBottomLeftRadius"
              onPress={() => router.push("/historique")}
            />
          </View>
        </View>

        <View style={s.manifesto}>
          <T style={s.big}>La santé se protège avant la maladie.</T>
          <T style={s.body}>
            La Direction de la Promotion de la Santé (DPS) du Ministère de la
            Santé Publique élabore et coordonne les stratégies de prévention,
            d’éducation sanitaire et d’amélioration du cadre de vie.
          </T>
          <T style={s.body}>
            Son objectif : agir sur ce qui influence la santé et donner à chacun
            les moyens de l’améliorer.
          </T>
        </View>

        <T style={s.title}>Nos quatre domaines d’action</T>
        <View style={s.grid}>
          {POLES.map((p) => (
            <View key={p.title} style={s.domain}>
              <View style={[s.domainHead, { backgroundColor: p.color }]}>
                <Ionicons name={p.icon} size={30} color={WHITE} />
              </View>
              <View style={s.pad}>
                <T style={s.itemTitle}>{p.title}</T>
                <T style={s.small}>{p.text}</T>
              </View>
            </View>
          ))}
        </View>

        <T style={s.title}>Quatre gestes qui protègent</T>
        <View style={s.gestes}>
          {GESTES.map((g) => (
            <View key={g.icon} style={s.geste}>
              <View style={s.circle}>
                <Ionicons name={g.icon} size={28} color={colors.primary} />
              </View>
              <T style={s.gesteText}>{g.text}</T>
            </View>
          ))}
        </View>

        <View style={s.devise}>
          <T style={s.deviseText}>
            « Une population impliquée pour une promotion de la santé et des
            comportements sains garantis. »
          </T>
          <T style={s.deviseSource}>Direction de la Promotion de la Santé</T>
        </View>

        <Carrousel />

        <T style={s.title}>Comment ça marche</T>
        <View style={s.grid}>
          {STEPS.map((step, i) => (
            <View
              key={step.title}
              style={[s.step, { borderTopColor: step.tint }]}
            >
              <View style={s.stepTop}>
                <T style={[s.num, { color: step.tint }]}>{i + 1}</T>
                <Ionicons name={step.icon} size={26} color={step.tint} />
              </View>
              <T style={s.itemTitle}>{step.title}</T>
              <T style={s.small}>{step.text}</T>
            </View>
          ))}
        </View>

        <T style={s.foot}>
          Prochainement : visio sécurisée, messagerie avec le médecin,
          ordonnance numérique.
        </T>
      </View>
    </Master>
  );
}

function Carrousel() {
  const router = useRouter();
  const [width, setWidth] = useState(0);
  const [x] = useState(() => new Animated.Value(0));
  const list = useRef<any>(null);
  const index = useRef(0);

  const articles = ARTICLES.slice(0, 5);
  const card = Math.min(width * 0.74, 320);
  const step = card + 14;

  const go = (dir: number) => {
    const next = Math.max(
      0,
      Math.min(articles.length - 1, index.current + dir),
    );
    index.current = next;
    list.current?.scrollTo({ x: next * step, animated: true });
  };

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={s.sectionHeader}>
        <T style={s.title}>À lire sur la santé</T>
        <Pressable onPress={() => router.push("/sante")} hitSlop={10}>
          <T style={s.link}>Tout voir</T>
        </Pressable>
      </View>

      {width > 0 ? (
        <Animated.ScrollView
          ref={list}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x } } }],
            {
              useNativeDriver: Platform.OS !== "web",
              listener: (e: any) => {
                index.current = Math.round(
                  e.nativeEvent.contentOffset.x / step,
                );
              },
            },
          )}
          contentContainerStyle={{
            gap: 14,
            paddingHorizontal: (width - card) / 2,
            paddingVertical: 28,
          }}
        >
          {articles.map((a, i) => {
            const inputRange = [(i - 1) * step, i * step, (i + 1) * step];
            const num = (left: number, center: number, right = left) =>
              x.interpolate({
                inputRange,
                outputRange: [left, center, right],
                extrapolate: "clamp",
              });
            const rotate = x.interpolate({
              inputRange,
              outputRange: ["6deg", "0deg", "-6deg"],
              extrapolate: "clamp",
            });
            return (
              <Pressable
                key={a.key}
                onPress={() => router.push("/sante")}
                style={{ width: card }}
              >
                <Animated.View
                  style={{ transform: [{ scale: num(0.88, 1) }, { rotate }] }}
                >
                  <Animated.Image
                    source={{ uri: a.cover }}
                    style={[
                      s.cover,
                      { transform: [{ translateY: num(-16, 0) }] },
                    ]}
                  />
                  <Animated.View
                    style={[
                      s.caption,
                      {
                        transform: [
                          { translateY: num(18, -28) },
                          { translateX: num(28, 0, -28) },
                        ],
                      },
                    ]}
                  >
                    <T style={s.itemTitle} numberOfLines={2}>
                      {a.titre}
                    </T>
                    <T style={s.small} numberOfLines={3}>
                      {a.extrait}
                    </T>
                  </Animated.View>
                </Animated.View>
              </Pressable>
            );
          })}
        </Animated.ScrollView>
      ) : null}

      <View style={s.arrows}>
        {[-1, 1].map((dir) => (
          <Pressable
            key={dir}
            accessibilityRole="button"
            accessibilityLabel={
              dir < 0 ? "Article précédent" : "Article suivant"
            }
            onPress={() => go(dir)}
            style={({ pressed }) => [s.arrow, pressed && s.pressed]}
          >
            <Ionicons
              name={dir < 0 ? "arrow-back" : "arrow-forward"}
              size={18}
              color={WHITE}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/* Frise géométrique inspirée du Ndop */
function Frieze() {
  return (
    <View style={s.frieze}>
      {Array.from({ length: 36 }, (_, i) => (
        <View key={i} style={s.motif}>
          {i % 3 === 0 ? (
            <View style={s.ring}>
              <View style={s.core} />
            </View>
          ) : i % 3 === 1 ? (
            <View style={s.lozenge} />
          ) : (
            [0, 1, 2].map((n) => <View key={n} style={s.bar} />)
          )}
        </View>
      ))}
    </View>
  );
}

function Tile({
  icon,
  label,
  sub,
  bg,
  tint,
  corner,
  onPress,
}: {
  icon: IconName;
  label: string;
  sub: string;
  bg: string;
  tint: string;
  corner:
    | "borderTopLeftRadius"
    | "borderTopRightRadius"
    | "borderBottomLeftRadius"
    | "borderBottomRightRadius";
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.tile,
        { backgroundColor: bg, [corner]: 44 },
        pressed && s.pressed,
      ]}
    >
      <Ionicons name={icon} size={28} color={tint} />
      <View>
        <T style={s.itemTitle}>{label}</T>
        <T style={s.small}>{sub}</T>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1240,
    alignSelf: "center",
    paddingHorizontal: space.lg,
    paddingTop: space.md,
  },
  flex: { flex: 1 },
  pad: { padding: space.md },
  pressed: { opacity: 0.85 },
  small: {
    ...font.small,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
    marginTop: 3,
  },
  body: { ...font.body, color: colors.inkSoft },
  itemTitle: {
    fontFamily: BOLD,
    fontSize: 14,
    lineHeight: 19,
    color: colors.ink,
  },
  title: {
    ...font.h3,
    color: colors.ink,
    marginTop: space.xxxl,
    marginBottom: space.lg,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flex: 1, flexDirection: "row", alignItems: "center", gap: 14 },
  logo: {
    width: 26,
    height: 26,
    backgroundColor: colors.accent,
    borderWidth: 6,
    borderColor: colors.primary,
    transform: [{ rotate: "45deg" }],
  },
  brandName: { fontFamily: BOLD, fontSize: 16, color: colors.primary },
  badge: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { fontFamily: BOLD, fontSize: 11, color: colors.primary },
  headline: {
    fontFamily: BOLD,
    fontSize: 28,
    lineHeight: 36,
    color: colors.ink,
    marginTop: space.lg,
    maxWidth: 600,
  },
  lede: {
    ...font.body,
    color: colors.inkSoft,
    marginTop: space.sm,
    marginBottom: space.xl,
  },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    padding: space.md,
    borderLeftWidth: 5,
    marginBottom: space.lg,
  },
  bannerText: { ...font.small, color: colors.ink, flex: 1 },

  hgrid: { gap: space.lg },
  hgridWide: { flexDirection: "row", alignItems: "stretch" },
  hero: {
    backgroundColor: colors.primary,
    overflow: "hidden",
    borderRadius: radius.md,
    borderTopLeftRadius: 56,
    borderBottomRightRadius: 56,
  },
  frieze: {
    flexDirection: "row",
    height: 40,
    overflow: "hidden",
    backgroundColor: colors.accent,
  },
  motif: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRightWidth: 2,
    borderColor: colors.primary,
  },
  ring: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
  },
  core: { width: 6, height: 6, borderRadius: 3, backgroundColor: WHITE },
  lozenge: {
    width: 18,
    height: 18,
    borderWidth: 3,
    borderColor: colors.primary,
    backgroundColor: WHITE,
    transform: [{ rotate: "45deg" }],
  },
  bar: { width: 22, height: 3, backgroundColor: WHITE },
  heroBody: { flexGrow: 1, padding: space.xl, justifyContent: "center" },
  heroTitle: { fontFamily: BOLD, fontSize: 28, lineHeight: 36, color: WHITE },
  heroText: { ...font.body, color: WHITE, opacity: 0.85, marginTop: space.md },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: WHITE,
    borderRadius: 999,
    paddingLeft: space.lg,
    padding: 6,
    marginTop: space.xl,
  },
  ctaText: {
    fontFamily: BOLD,
    fontSize: 14,
    color: colors.primary,
    flexShrink: 1,
  },
  ctaArrow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  heroNote: {
    ...font.small,
    fontSize: 11,
    lineHeight: 17,
    color: WHITE,
    opacity: 0.75,
    marginTop: space.lg,
  },
  tile: {
    flexBasis: "46%",
    flexGrow: 1,
    minHeight: 138,
    padding: space.md,
    borderRadius: radius.md,
    justifyContent: "space-between",
    gap: space.md,
  },

  manifesto: {
    marginTop: space.xxxl,
    borderLeftWidth: 6,
    borderLeftColor: colors.accent,
    paddingLeft: space.lg,
    gap: space.sm,
  },
  big: {
    fontFamily: BOLD,
    fontSize: 24,
    lineHeight: 32,
    color: colors.primary,
  },

  domain: {
    flexBasis: "46%",
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  domainHead: {
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderBottomRightRadius: 36,
  },

  gestes: { flexDirection: "row", flexWrap: "wrap", rowGap: space.lg },
  geste: { width: "50%", alignItems: "center", paddingHorizontal: space.sm },
  circle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  gesteText: {
    ...font.small,
    color: colors.ink,
    textAlign: "center",
    marginTop: space.sm,
  },

  devise: {
    marginTop: space.xxxl,
    backgroundColor: colors.primary,
    padding: space.xl,
    borderRadius: radius.md,
    borderTopRightRadius: 56,
    borderBottomLeftRadius: 56,
  },
  deviseText: { fontFamily: BOLD, fontSize: 18, lineHeight: 28, color: WHITE },
  deviseSource: {
    ...font.small,
    color: WHITE,
    opacity: 0.75,
    marginTop: space.md,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  link: {
    fontFamily: BOLD,
    fontSize: 12,
    color: colors.primary,
    textDecorationLine: "underline",
  },
  cover: { width: "100%", height: 190, borderRadius: radius.lg },
  caption: {
    marginHorizontal: space.md,
    padding: space.md,
    minHeight: 116,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderBottomWidth: 4,
    borderBottomColor: colors.accent,
  },
  arrows: { flexDirection: "row", justifyContent: "center", gap: space.md },
  arrow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  step: {
    flexBasis: 200,
    flexGrow: 1,
    padding: space.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderTopWidth: 6,
  },
  stepTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space.sm,
  },
  num: { fontFamily: BOLD, fontSize: 34 },
  foot: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    marginVertical: space.xl,
  },
});
