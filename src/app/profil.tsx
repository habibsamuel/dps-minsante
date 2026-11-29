import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Field } from '@/components/auth/fields';
import { Master } from '@/components/layout';
import { Badge, Button } from '@/components/ui';
import type { IconName } from '@/lib/navigation';
import { colors, radius, shadow, space } from '@/theme';

/* ------------------------------------------------------------------ */
/*  Données d'exemple (à brancher plus tard)                           */
/* ------------------------------------------------------------------ */

const WIDE_MIN = 1024;

const PROFILE = {
  initials: 'MN',
  name: 'Marie Ngono',
  phone: '6 77 12 34 56',
  city: 'Yaoundé',
};

const STATS = [
  { value: '4', label: 'Demandes' },
  { value: '7', label: 'Évaluations' },
  { value: '82', label: 'Indice santé' },
];

const ACCOUNT_ROWS = [
  { label: 'Type de compte', value: 'Patient' },
  { label: 'Statut', value: 'Compte actif' },
  { label: 'Langue', value: 'Français' },
];

const ACTIVITY: { icon: IconName; label: string; hint: string; href: Href }[] = [
  { icon: 'grid', label: 'Tableau de bord', hint: 'Vue d’ensemble', href: '/dashboard' },
  { icon: 'sparkles', label: 'Auto-évaluation IA', hint: 'Mes courbes d’évolution', href: '/dashboard/auto-evaluation' },
  { icon: 'document-text', label: 'Mes demandes', hint: 'Suivre mes consultations', href: '/historique' },
  { icon: 'refresh', label: 'Refaire une évaluation', hint: 'Un nouveau point', href: '/triage' },
];

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function ProfilScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_MIN;

  /* ---------- Blocs ---------- */

  const identity = (
    <View style={styles.identity}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{PROFILE.initials}</Text>
      </View>
      <Text style={styles.name}>{PROFILE.name}</Text>

      <View style={styles.badges}>
        <Badge label="Patient" tone="primary" />
        <Badge label="Compte actif" tone="calm" />
      </View>

      <View style={styles.contact}>
        <View style={styles.contactItem}>
          <Ionicons name="call-outline" size={15} color={colors.muted} />
          <Text style={styles.contactText}>+237 {PROFILE.phone}</Text>
        </View>
        <View style={styles.contactItem}>
          <Ionicons name="location-outline" size={15} color={colors.muted} />
          <Text style={styles.contactText}>{PROFILE.city}</Text>
        </View>
      </View>

      <View style={styles.stats}>
        {STATS.map((stat) => (
          <View key={stat.label} style={styles.stat}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const form = (
    <Section title="Informations personnelles" first={wide}>
      <View style={styles.formCard}>
        <View style={styles.fieldRow}>
          <View style={styles.col}>
            <Field label="Nom complet" icon="person-outline" defaultValue={PROFILE.name} autoCapitalize="words" />
          </View>
          <View style={styles.col}>
            <Field label="Téléphone" prefix="+237" defaultValue={PROFILE.phone} keyboardType="phone-pad" />
          </View>
        </View>
        <Field label="Ville" icon="location-outline" defaultValue={PROFILE.city} autoCapitalize="words" />
        <View style={styles.formAction}>
          <Button label="Enregistrer" onPress={() => {}} />
        </View>
      </View>
    </Section>
  );

  const activity = (
    <Section title="Mon activité">
      <View style={styles.tiles}>
        {ACTIVITY.map((item) => (
          <Pressable
            key={item.label}
            accessibilityRole="link"
            onPress={() => router.push(item.href)}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
          >
            <View style={styles.tileTop}>
              <View style={styles.tileIcon}>
                <Ionicons name={item.icon} size={20} color={colors.primary} />
              </View>
              <Ionicons name="arrow-forward" size={16} color={colors.muted} />
            </View>
            <Text style={styles.tileLabel}>{item.label}</Text>
            <Text style={styles.tileHint}>{item.hint}</Text>
          </Pressable>
        ))}
      </View>
    </Section>
  );

  const account = (
    <Section title="Mon compte" first={wide}>
      <View style={styles.listCard}>
        {ACCOUNT_ROWS.map((row, i) => (
          <View key={row.label} style={[styles.infoRow, i > 0 && styles.rowBorder]}>
            <Text style={styles.infoLabel}>{row.label}</Text>
            <Text style={styles.infoValue}>{row.value}</Text>
          </View>
        ))}
      </View>
    </Section>
  );

  const prefs = (
    <View style={[styles.prefRow, styles.sectionGap]}>
      <View style={styles.prefCol}>
        <Text style={styles.sectionTitle}>Préférences</Text>
        <View style={styles.prefCard}>
          <View style={styles.prefHead}>
            <View style={styles.prefIcon}>
              <Ionicons name="globe-outline" size={18} color={colors.primary} />
            </View>
            <View style={styles.prefText}>
              <Text style={styles.prefTitle}>Langue</Text>
              <Text style={styles.prefSub}>Enregistrée sur cet appareil.</Text>
            </View>
          </View>
          <View style={styles.segment}>
            <View style={[styles.segItem, styles.segItemOn]}>
              <Text style={[styles.segText, styles.segTextOn]}>Français</Text>
            </View>
            <View style={styles.segItem}>
              <Text style={styles.segText}>English</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.prefCol}>
        <Text style={styles.sectionTitle}>Données et confidentialité</Text>
        <View style={styles.prefCard}>
          <View style={styles.privacyRow}>
            <Ionicons name="shield-checkmark" size={18} color={colors.primary} />
            <Text style={styles.privacyText}>
              Tout reste sur cet appareil. Le chiffrement côté serveur sera activé avec la connexion au serveur.
            </Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => {}} style={styles.dangerRow}>
            <Ionicons name="trash-outline" size={17} color={colors.danger} />
            <Text style={styles.dangerText}>Effacer mon historique</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  const signOut = (
    <View style={styles.signOut}>
      <Button label="Se déconnecter" variant="ghost" onPress={() => router.replace('/')} />
    </View>
  );

  /* ---------- Disposition ---------- */

  return (
    <Master title="Profil">
      {wide ? (
        <View style={styles.cols}>
          <View style={styles.side}>
            {identity}
            {account}
            {signOut}
          </View>
          <View style={styles.main}>
            {form}
            {activity}
            {prefs}
          </View>
        </View>
      ) : (
        <View style={styles.single}>
          {identity}
          {form}
          {activity}
          {account}
          {prefs}
          {signOut}
        </View>
      )}
    </Master>
  );
}

function Section({ title, first, children }: { title: string; first?: boolean; children: ReactNode }) {
  return (
    <View style={first ? undefined : styles.sectionGap}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const card = {
  borderRadius: radius.lg,
  backgroundColor: colors.surface,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: colors.line,
} as const;

const styles = StyleSheet.create({
  pressed: { opacity: 0.9 },

  // Disposition
  single: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingBottom: space.lg },
  cols: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.xl,
    paddingBottom: space.lg,
  },
  side: { width: 320 },
  main: { flex: 1 },
  sectionGap: { marginTop: space.xl },

  // Identité
  identity: {
    alignItems: 'center',
    marginTop: space.md,
    padding: space.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...shadow.soft,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.primarySoft,
  },
  avatarText: { fontFamily: 'Comfortaa_700Bold', fontSize: 28, color: '#FFFFFF' },
  name: { fontFamily: 'Comfortaa_700Bold', fontSize: 22, color: colors.ink, marginTop: space.md, textAlign: 'center' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, marginTop: space.md },
  contact: { alignItems: 'center', gap: space.sm, marginTop: space.md },
  contactItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contactText: { fontFamily: 'Comfortaa_500Medium', fontSize: 13, color: colors.inkSoft },
  stats: { flexDirection: 'row', alignSelf: 'stretch', gap: space.sm, marginTop: space.xl },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.md, borderRadius: radius.md, backgroundColor: colors.sand },
  statValue: { fontFamily: 'Comfortaa_700Bold', fontSize: 22, color: colors.primary },
  statLabel: { fontFamily: 'Comfortaa_500Medium', fontSize: 11, color: colors.muted, marginTop: 2 },

  // Titres de section
  sectionTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.muted,
    marginBottom: space.sm,
    paddingHorizontal: space.xs,
  },

  // Formulaire
  formCard: { ...card, paddingHorizontal: space.lg, paddingBottom: space.lg, paddingTop: space.xs },
  fieldRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg },
  col: { flexGrow: 1, flexBasis: 220 },
  formAction: { marginTop: space.xl },

  // Tuiles d'activité
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: { ...card, flexGrow: 1, flexBasis: 200, padding: space.lg, ...shadow.soft },
  tileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { fontFamily: 'Comfortaa_700Bold', fontSize: 14, color: colors.ink, marginTop: space.md },
  tileHint: { fontFamily: 'Comfortaa_500Medium', fontSize: 12, color: colors.muted, marginTop: 2 },

  // Liste du compte
  listCard: { ...card, overflow: 'hidden' },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  infoRow: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: 2 },
  infoLabel: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 12, color: colors.muted },
  infoValue: { fontFamily: 'Comfortaa_700Bold', fontSize: 15, color: colors.ink },

  // Préférences et confidentialité
  prefRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
  prefCol: { flexGrow: 1, flexBasis: 280 },
  prefCard: { ...card, padding: space.lg, gap: space.md },
  prefHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  prefIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefText: { flex: 1 },
  prefTitle: { fontFamily: 'Comfortaa_700Bold', fontSize: 14, color: colors.ink },
  prefSub: { fontFamily: 'Comfortaa_500Medium', fontSize: 12, color: colors.muted, marginTop: 1 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 999, backgroundColor: colors.sandDeep },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 999 },
  segItemOn: { backgroundColor: colors.primary },
  segText: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 13, color: colors.inkSoft },
  segTextOn: { color: '#FFFFFF', fontFamily: 'Comfortaa_700Bold' },
  privacyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  privacyText: { flex: 1, fontFamily: 'Comfortaa_500Medium', fontSize: 13, lineHeight: 20, color: colors.inkSoft },
  dangerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, alignSelf: 'flex-start', paddingVertical: space.sm },
  dangerText: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 13, color: colors.danger },

  signOut: { marginTop: space.xl },
});