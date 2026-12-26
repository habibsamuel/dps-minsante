import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type PressableStateCallbackType,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FOOTER_SECTIONS } from "@/lib/navigation";
import { colors, shadow } from "@/theme";

/* ------------------------------------------------------------------ */
/*  Palette                                                            */
/* ------------------------------------------------------------------ */

const GREEN = colors.primary;
const WHITE = "#FFFFFF";
const TEXT_SOFT = "rgba(255, 255, 255, 0.9)";
const TEXT_MUTED = "rgba(255, 255, 255, 0.62)";
const LINE = "rgba(255, 255, 255, 0.14)";
const CORNER = 28;
const WIDE_MIN = 768;

const LOGO = require("../../../assets/images/logo.png");
const CAMEROON_MAP = require("../../../assets/images/cameroun.png");

type HoverState = PressableStateCallbackType & { hovered?: boolean };

/* ------------------------------------------------------------------ */
/*  Composant                                                          */
/* ------------------------------------------------------------------ */

export function Footer() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_MIN;

  const year = new Date().getFullYear();

  const openMail = () => {
    router.push("mailto:contact@dps-minsante.cm");
  };

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.block,
          wide && styles.padWide,
          { paddingBottom: Math.max(insets.bottom, 12) + 16 },
        ]}
      >
        {/* ===== Carte du Cameroun en fond, en bas à droite ===== */}
        {wide ? (
          <View style={styles.mapBackdrop} pointerEvents="none">
            <Image
              source={CAMEROON_MAP}
              style={styles.mapImage}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
              accessibilityLabel="Carte du Cameroun — Direction de la Promotion de la Santé"
            />
            {/* Fondu horizontal : vert opaque à gauche → transparent à droite */}
            <LinearGradient
              colors={[GREEN, "rgba(0,0,0,0)"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            {/* Fondu vertical : transparent en haut → vert en bas */}
            <LinearGradient
              colors={["rgba(0,0,0,0)", GREEN]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          </View>
        ) : null}

        {/* ===== Contenu (au-dessus de l'image) ===== */}
        <View style={styles.content}>
          {/* ----- Rangée principale : logo · liens · réseaux ----- */}
          <View style={[styles.top, wide && styles.topWide]}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Accueil — DPS Minsanté"
              onPress={() => router.replace("/")}
              style={styles.logoWrap}
            >
              <Image
                source={LOGO}
                style={styles.logo}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </Pressable>

            <View style={[styles.links, wide && styles.linksWide]}>
              {FOOTER_SECTIONS.flatMap((section) => section.links).map(
                (link) => (
                  <AnimatedLink
                    key={link.key}
                    label={link.label}
                    onPress={() => router.push(link.href)}
                  />
                ),
              )}
            </View>

            <View style={styles.socialRow}>
              <SocialIcon name="logo-facebook" />
              <SocialIcon name="logo-instagram" />
              <SocialIcon name="logo-tiktok" />
              <SocialIcon name="logo-youtube" />
            </View>
          </View>

          {/* ----- Section du milieu : texte + bouton flèche ----- */}
          <View style={styles.hero}>
            <View style={styles.heroLeft}>
              <Text style={[styles.heroTitle, wide && styles.heroTitleWide]}>
                DPS Minsanté
              </Text>
              <Text style={[styles.heroText, wide && styles.heroTextWide]}>
                Orientation et téléconsultation pour la santé de tous, partout
                au Cameroun.
              </Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Nous écrire par email"
                onPress={openMail}
                style={(state) => {
                  const { pressed, hovered } = state as HoverState;
                  return [
                    styles.arrowBtn,
                    hovered && styles.arrowBtnHover,
                    pressed && styles.arrowBtnPressed,
                  ];
                }}
              >
                {(state) => (
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={(state as HoverState).hovered ? GREEN : WHITE}
                  />
                )}
              </Pressable>
            </View>
          </View>

          {/* ----- Barre inférieure : 3 zones ----- */}
          <View style={[styles.bottom, wide && styles.bottomWide]}>
            <Text style={styles.legal}>
              © {year} DPS Minsanté. Tous droits réservés.
            </Text>

            {wide ? (
              <View style={styles.bottomCenter}>
                <Text style={styles.bottomCenterText}>
                  Design by DPS Minsanté
                </Text>
              </View>
            ) : null}

            <View style={styles.bottomRight}>
              <Text style={styles.contactText}>+237 6XX XXX XXX</Text>
              <Text style={styles.contactText}>contact@dps-minsante.cm</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Sous-composants                                                    */
/* ------------------------------------------------------------------ */

function AnimatedLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const anim = useRef(new Animated.Value(0)).current; // 0 = repos, 1 = actif

  const animate = (toValue: number) => {
    Animated.spring(anim, {
      toValue,
      friction: 7,
      tension: 120,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -3],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1],
  });

  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      onHoverIn={() => animate(1)}
      onHoverOut={() => animate(0)}
      onPressIn={() => animate(1)}
      onPressOut={() => animate(0)}
      style={styles.linkRow}
    >
      <Animated.View style={{ opacity, transform: [{ translateY }] }}>
        <Text style={styles.link}>{label}</Text>
        <Animated.View
          style={[styles.underline, { transform: [{ scaleX: anim }] }]}
        />
      </Animated.View>
    </Pressable>
  );
}

function SocialIcon({
  name,
}: {
  name: React.ComponentProps<typeof Ionicons>["name"];
}) {
  return (
    <Pressable
      accessibilityRole="link"
      style={({ pressed }) => [styles.social, pressed && styles.socialPressed]}
    >
      <Ionicons name={name} size={16} color={TEXT_SOFT} />
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  root: { marginTop: 24 },
  padWide: { paddingHorizontal: 48 },

  block: {
    backgroundColor: GREEN,
    borderTopLeftRadius: CORNER,
    borderTopRightRadius: CORNER,
    paddingHorizontal: 24,
    paddingTop: 28,
    overflow: "hidden", // coupe l'image au bord du bloc
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
    ...shadow.card,
  },

  /* ---- Image en fond ---- */
  mapBackdrop: {
    position: "absolute",
    right: 48,
    bottom: 0,
    width: 420,
    height: 320,
    zIndex: 0,
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },

  /* ---- Contenu au-dessus ---- */
  content: {
    position: "relative",
    zIndex: 1,
  },

  /* ---- Rangée principale ---- */
  top: { gap: 20 },
  topWide: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 32,
  },

  logoWrap: { alignSelf: "flex-start" },
  logo: { width: 90, height: 40 },

  links: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 20,
  },
  linksWide: {
    flex: 1,
    justifyContent: "center",
    flexWrap: "nowrap",
    gap: 28,
  },
  linkRow: { paddingVertical: 6 },
  link: {
    fontFamily: "Comfortaa_500Medium",
    fontSize: 14,
    color: WHITE,
  },
  underline: {
    height: 2,
    marginTop: 4,
    borderRadius: 1,
    backgroundColor: WHITE,
  },

  socialRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-start",
  },
  social: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: LINE,
  },
  socialPressed: { transform: [{ scale: 0.92 }] },

  /* ---- Section du milieu ---- */
  hero: {
    marginTop: 40,
    gap: 24,
  },
  heroLeft: {
    alignItems: "flex-start",
    gap: 12,
    maxWidth: 520,
  },
  heroTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 32,
    lineHeight: 38,
    color: WHITE,
    letterSpacing: -0.5,
  },
  heroTitleWide: { fontSize: 44, lineHeight: 50 },
  heroText: {
    fontFamily: "Comfortaa_400Regular",
    fontSize: 14,
    lineHeight: 22,
    color: TEXT_SOFT,
  },
  heroTextWide: { fontSize: 15, lineHeight: 24 },

  arrowBtn: {
    marginTop: 12,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.5)",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  arrowBtnHover: {
    backgroundColor: WHITE,
    borderColor: WHITE,
    transform: [{ translateY: -2 }],
  },
  arrowBtnPressed: { transform: [{ scale: 0.94 }] },

  /* ---- Barre inférieure ---- */
  bottom: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 40,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: LINE,
  },
  bottomWide: { flexWrap: "nowrap" },
  legal: {
    fontFamily: "Comfortaa_400Regular",
    fontSize: 12,
    color: TEXT_MUTED,
    flexShrink: 1,
  },
  bottomCenter: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    pointerEvents: "none",
  },
  bottomCenterText: {
    fontFamily: "Comfortaa_500Medium",
    fontSize: 12,
    color: TEXT_MUTED,
    letterSpacing: 0.4,
  },
  bottomRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  contactText: {
    fontFamily: "Comfortaa_400Regular",
    fontSize: 12,
    color: TEXT_MUTED,
  },
});