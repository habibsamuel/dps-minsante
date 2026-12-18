import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { T } from '@/components/ui/T';
import { colors, font, radius, shadow, space } from '@/theme';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type CompteStatut = 'en_attente' | 'actif' | 'refuse';
type CompteType = 'praticien' | 'pharmacie' | 'fosa';

type ComptePro = {
  id: string;
  nom: string;
  type: CompteType;
  ville: string;
  licence: string;
  soumisLe: string;
  statut: CompteStatut;
  note?: string;
};

type EvolutionCard = {
  key: string;
  label: string;
  value: string;
  delta: string;
  deltaPositive: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  spark: number[];
  tint: string;
};

type EvenementDPS = {
  id: string;
  titre: string;
  lieu: string;
  date: string;
  participants: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

type GroupeCommunaute = {
  id: string;
  nom: string;
  description: string;
  membres: number;
  activité: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

/* ------------------------------------------------------------------ */
/*  Données de démo                                                    */
/* ------------------------------------------------------------------ */

const DEMO: ComptePro[] = [
  { id: 'a1', nom: 'Dr Sandrine Mbarga', type: 'praticien', ville: 'Yaoundé', licence: 'CM-2345', soumisLe: '2026-12-14', statut: 'en_attente' },
  { id: 'a2', nom: 'Pharmacie du Centre', type: 'pharmacie', ville: 'Douala', licence: 'PH-8891', soumisLe: '2026-12-13', statut: 'en_attente' },
  { id: 'a3', nom: 'Hôpital Régional de Garoua', type: 'fosa', ville: 'Garoua', licence: 'AG-4420', soumisLe: '2026-12-12', statut: 'en_attente' },
  { id: 'a4', nom: 'Dr Ibrahim Sali', type: 'praticien', ville: 'Garoua', licence: 'CM-2200', soumisLe: '2026-12-10', statut: 'actif' },
  { id: 'a5', nom: 'Clinique de la Famille', type: 'fosa', ville: 'Bafoussam', licence: 'AG-1180', soumisLe: '2026-12-08', statut: 'actif' },
  { id: 'a6', nom: 'Dr Test Incomplet', type: 'praticien', ville: 'Douala', licence: 'CM-0000', soumisLe: '2026-12-05', statut: 'refuse', note: 'Numéro d’ordre non vérifié.' },
];

const EVOLUTION: EvolutionCard[] = [
  {
    key: 'users',
    label: 'Utilisateurs',
    value: '1 248',
    delta: '+12 %',
    deltaPositive: true,
    icon: 'people-outline',
    spark: [12, 18, 15, 22, 28, 31, 37, 42],
    tint: colors.primary,
  },
  {
    key: 'consults',
    label: 'Consultations',
    value: '342',
    delta: '+8 %',
    deltaPositive: true,
    icon: 'medkit-outline',
    spark: [20, 17, 24, 22, 30, 28, 35, 38],
    tint: colors.accent,
  },
  {
    key: 'pending',
    label: 'Comptes en attente',
    value: '3',
    delta: '-2',
    deltaPositive: false,
    icon: 'time-outline',
    spark: [8, 7, 6, 5, 6, 4, 3, 3],
    tint: colors.warning,
  },
];

const EVENEMENTS: EvenementDPS[] = [
  {
    id: 'ev1',
    titre: 'Campagne de vaccination rougeole',
    lieu: 'Yaoundé · 12 centres',
    date: '2026-12-10',
    participants: 4200,
    icon: 'medkit-outline',
    color: colors.primary,
  },
  {
    id: 'ev2',
    titre: 'Journée dépistage diabète & HTA',
    lieu: 'Douala · Hôpital Laquintinie',
    date: '2026-12-06',
    participants: 860,
    icon: 'heart-outline',
    color: colors.danger,
  },
  {
    id: 'ev3',
    titre: 'Atelier prévention paludisme',
    lieu: 'Garoua · Écoles primaires',
    date: '2026-12-02',
    participants: 1340,
    icon: 'bug-outline',
    color: colors.accent,
  },
];

const GROUPES: GroupeCommunaute[] = [
  {
    id: 'paludisme',
    nom: 'Paludisme',
    description: 'Prévention, symptômes, traitements.',
    membres: 479,
    activité: 'il y a 1 h',
    icon: 'bug-outline',
    color: colors.accent,
  },
  {
    id: 'maternite',
    nom: 'Maternité',
    description: 'Grossesse, accouchement, nourrisson.',
    membres: 853,
    activité: 'il y a 30 min',
    icon: 'heart-outline',
    color: colors.primary,
  },
  {
    id: 'nutrition',
    nom: 'Nutrition',
    description: 'Alimentation, carences, recettes locales.',
    membres: 687,
    activité: 'il y a 20 min',
    icon: 'leaf-outline',
    color: colors.calm,
  },
];

const TYPE_LABEL: Record<CompteType, string> = {
  praticien: 'Praticien',
  pharmacie: 'Pharmacie',
  fosa: 'Formation sanitaire',
};

const STATUT_LABEL: Record<CompteStatut, string> = {
  en_attente: 'En attente',
  actif: 'Actif',
  refuse: 'Refusé',
};

const FILTRES: { key: CompteStatut | 'all'; label: string }[] = [
  { key: 'en_attente', label: 'En attente' },
  { key: 'actif', label: 'Actifs' },
  { key: 'refuse', label: 'Refusés' },
  { key: 'all', label: 'Tous' },
];

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function AdminHome() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* ---------- En-tête ---------- */}
      <View style={styles.pageHead}>
        <View style={{ flex: 1 }}>
          <T style={styles.title}>Vue d’ensemble</T>
          <T style={styles.lede}>
            Suivi de la plateforme, validation des comptes et animation de la communauté.
          </T>
        </View>
      </View>

      {/* ---------- Cartes d'évolution ---------- */}
      <View style={styles.grid}>
        {EVOLUTION.map((c) => (
          <EvolutionStatCard key={c.key} card={c} />
        ))}
      </View>

      {/* ---------- Résumé de la plateforme ---------- */}
      <View style={styles.panel}>
        <View style={styles.panelHead}>
          <View style={{ flex: 1 }}>
            <T style={styles.panelTitle}>Résumé de la plateforme</T>
            <T style={styles.panelSub}>
              Indicateurs clés à la date du 16 décembre 2026.
            </T>
          </View>
          <Pressable
            onPress={() => router.push('/admin/stats')}
            style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.7 }]}
          >
            <T style={styles.linkBtnText}>Voir les statistiques</T>
            <Ionicons name="arrow-forward" size={14} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.summaryGrid}>
          <SummaryItem label="Utilisateurs" value="1 248" delta="+12 %" />
          <SummaryItem label="Consultations" value="342" delta="+8 %" />
          <SummaryItem label="Praticiens" value="18" delta="+1" />
          <SummaryItem label="Articles" value="15" delta="+4" />
        </View>

        <View style={styles.summaryFoot}>
          <Ionicons name="information-circle-outline" size={14} color={colors.muted} />
          <Text style={styles.summaryFootText}>
            Les chiffres sont mis à jour chaque nuit par la DPS.
          </Text>
        </View>
      </View>

      {/* ---------- Événements DPS ---------- */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <View style={{ flex: 1 }}>
            <T style={styles.sectionTitle}>Événements de la DPS</T>
            <T style={styles.sectionLede}>Les trois dernières actions menées au Cameroun.</T>
          </View>
        </View>

        <View style={styles.grid}>
          {EVENEMENTS.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </View>
      </View>

      {/* ---------- Groupes de la communauté ---------- */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <View style={{ flex: 1 }}>
            <T style={styles.sectionTitle}>Groupes de la communauté</T>
            <T style={styles.sectionLede}>Les trois groupes les plus actifs.</T>
          </View>
          <Pressable
            onPress={() => router.push('/communaute')}
            style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.7 }]}
          >
            <T style={styles.linkBtnText}>Voir plus</T>
            <Ionicons name="arrow-forward" size={14} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.grid}>
          {GROUPES.map((g) => (
            <GroupCard key={g.id} group={g} onPress={() => router.push('/communaute')} />
          ))}
        </View>
      </View>

      {/* ---------- Validation des comptes ---------- */}
      <ValidationComptes />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte de stat avec sparkline                                       */
/* ------------------------------------------------------------------ */

function EvolutionStatCard({ card }: { card: EvolutionCard }) {
  const max = Math.max(...card.spark);
  const min = Math.min(...card.spark);
  const range = max - min || 1;

  return (
    <View style={styles.statCard}>
      <View style={styles.statTop}>
        <View style={[styles.statIcon, { backgroundColor: `${card.tint}18` }]}>
          <Ionicons name={card.icon} size={16} color={card.tint} />
        </View>
        <View
          style={[
            styles.deltaChip,
            { backgroundColor: card.deltaPositive ? colors.calmSoft : colors.dangerSoft },
          ]}
        >
          <Ionicons
            name={card.deltaPositive ? 'trending-up' : 'trending-down'}
            size={12}
            color={card.deltaPositive ? colors.calm : colors.danger}
          />
          <Text
            style={[
              styles.deltaText,
              { color: card.deltaPositive ? colors.calm : colors.danger },
            ]}
          >
            {card.delta}
          </Text>
        </View>
      </View>

      <Text style={styles.statValue}>{card.value}</Text>
      <T style={styles.statLabel}>{card.label}</T>

      <View style={styles.spark}>
        {card.spark.map((v, i) => {
          const h = 8 + ((v - min) / range) * 32;
          return (
            <View
              key={i}
              style={[
                styles.sparkBar,
                {
                  height: h,
                  backgroundColor: card.tint,
                  opacity: 0.35 + (i / card.spark.length) * 0.65,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Résumé de plateforme — ligne                                       */
/* ------------------------------------------------------------------ */

function SummaryItem({
  label,
  value,
  delta,
}: {
  label: string;
  value: string;
  delta: string;
}) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue}>{value}</Text>
      <T style={styles.summaryLabel}>{label}</T>
      <Text style={styles.summaryDelta}>{delta}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte événement DPS                                                */
/* ------------------------------------------------------------------ */

function EventCard({ event }: { event: EvenementDPS }) {
  return (
    <View style={styles.eventCard}>
      <View style={[styles.eventIcon, { backgroundColor: `${event.color}18` }]}>
        <Ionicons name={event.icon} size={18} color={event.color} />
      </View>
      <Text style={styles.eventTitle} numberOfLines={2}>
        {event.titre}
      </Text>
      <View style={styles.eventMetaRow}>
        <Ionicons name="location-outline" size={11} color={colors.muted} />
        <Text style={styles.eventMeta} numberOfLines={1}>
          {event.lieu}
        </Text>
      </View>
      <View style={styles.eventMetaRow}>
        <Ionicons name="calendar-outline" size={11} color={colors.muted} />
        <Text style={styles.eventMeta}>{event.date}</Text>
      </View>
      <View style={styles.eventFooter}>
        <Ionicons name="people-outline" size={11} color={colors.muted} />
        <Text style={styles.eventMeta}>
          {event.participants.toLocaleString('fr-FR')} participants
        </Text>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte groupe communauté                                            */
/* ------------------------------------------------------------------ */

function GroupCard({
  group,
  onPress,
}: {
  group: GroupeCommunaute;
  onPress: () => void;
}) {
  return (
    <View style={styles.groupCard}>
      <View style={styles.groupTop}>
        <View style={[styles.groupIcon, { backgroundColor: `${group.color}18` }]}>
          <Ionicons name={group.icon} size={18} color={group.color} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.groupNom} numberOfLines={1}>
            {group.nom}
          </Text>
          <Text style={styles.groupDesc} numberOfLines={2}>
            {group.description}
          </Text>
        </View>
      </View>
      <View style={styles.groupFoot}>
        <View style={styles.groupMetaRow}>
          <Ionicons name="people-outline" size={11} color={colors.muted} />
          <Text style={styles.groupMeta}>
            {group.membres.toLocaleString('fr-FR')} membres
          </Text>
        </View>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.groupCta, pressed && { opacity: 0.7 }]}
        >
          <T style={styles.groupCtaText}>Voir plus</T>
          <Ionicons name="arrow-forward" size={12} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Validation des comptes — nouveau design                            */
/* ------------------------------------------------------------------ */

function ValidationComptes() {
  const [comptes, setComptes] = useState(DEMO);
  const [filtre, setFiltre] = useState<CompteStatut | 'all'>('en_attente');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: comptes.length,
      en_attente: comptes.filter((c) => c.statut === 'en_attente').length,
      actif: comptes.filter((c) => c.statut === 'actif').length,
      refuse: comptes.filter((c) => c.statut === 'refuse').length,
    }),
    [comptes],
  );

  const liste = useMemo(() => {
    if (filtre === 'all') return comptes;
    return comptes.filter((c) => c.statut === filtre);
  }, [comptes, filtre]);

  const valider = (id: string, statut: 'actif' | 'refuse') =>
    setComptes((prev) => prev.map((c) => (c.id === id ? { ...c, statut } : c)));

  return (
    <View style={styles.validationPanel}>
      {/* En-tête */}
      <View style={styles.valHead}>
        <View style={styles.valHeadLeft}>
          <View style={styles.valIcon}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <T style={styles.valTitle}>Validation des comptes professionnels</T>
            <T style={styles.valSub}>
              Vérifie les numéros d’ordre, d’autorisation ou d’agrément avant d’activer un compte.
            </T>
          </View>
        </View>
        <View style={styles.valCount}>
          <Ionicons name="time-outline" size={13} color={colors.warning} />
          <Text style={styles.valCountText}>{counts.en_attente}</Text>
        </View>
      </View>

      {/* Segmented tabs */}
      <View style={styles.segment}>
        {FILTRES.map((f) => {
          const active = filtre === f.key;
          const count = counts[f.key as keyof typeof counts];
          return (
            <Pressable
              key={f.key}
              onPress={() => setFiltre(f.key)}
              style={[styles.segItem, active && styles.segItemActive]}
            >
              <T style={[styles.segText, active && styles.segTextActive]}>{f.label}</T>
              <View style={[styles.segCount, active && styles.segCountActive]}>
                <Text style={[styles.segCountText, active && styles.segCountTextActive]}>
                  {count}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Liste */}
      {liste.length === 0 ? (
        <View style={styles.valEmpty}>
          <Ionicons name="checkmark-done-outline" size={28} color={colors.muted} />
          <T style={styles.valEmptyText}>Aucun compte dans cette catégorie.</T>
        </View>
      ) : (
        <View style={styles.valList}>
          {liste.map((c) => {
            const open = expandedId === c.id;
            const typeIcon: keyof typeof Ionicons.glyphMap =
              c.type === 'praticien'
                ? 'medkit-outline'
                : c.type === 'pharmacie'
                  ? 'storefront-outline'
                  : 'business-outline';
            const typeColor =
              c.type === 'praticien'
                ? colors.primary
                : c.type === 'pharmacie'
                  ? colors.calm
                  : colors.accent;

            return (
              <View key={c.id} style={[styles.valRow, open && styles.valRowOpen]}>
                {/* Ligne principale */}
                <Pressable
                  onPress={() => setExpandedId(open ? null : c.id)}
                  style={styles.valRowMain}
                >
                  <View style={[styles.valRowIcon, { backgroundColor: `${typeColor}18` }]}>
                    <Ionicons name={typeIcon} size={16} color={typeColor} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.valRowName} numberOfLines={1}>
                      {c.nom}
                    </Text>
                    <View style={styles.valRowMetaRow}>
                      <Text style={styles.valRowMeta}>{TYPE_LABEL[c.type]}</Text>
                      <Text style={styles.valRowSep}>·</Text>
                      <Text style={styles.valRowMeta}>{c.ville}</Text>
                      <Text style={styles.valRowSep}>·</Text>
                      <Text style={styles.valRowMeta}>N° {c.licence}</Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.valBadge,
                      c.statut === 'actif' && styles.valBadgeActif,
                      c.statut === 'refuse' && styles.valBadgeRefuse,
                    ]}
                  >
                    <T
                      style={[
                        styles.valBadgeText,
                        c.statut === 'actif' && styles.valBadgeTextActif,
                        c.statut === 'refuse' && styles.valBadgeTextRefuse,
                      ]}
                    >
                      {STATUT_LABEL[c.statut]}
                    </T>
                  </View>

                  <Ionicons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={colors.muted}
                  />
                </Pressable>

                {/* Détail déplié */}
                {open ? (
                  <View style={styles.valDetail}>
                    <View style={styles.valDetailRow}>
                      <Text style={styles.valDetailLabel}>Soumis le</Text>
                      <Text style={styles.valDetailValue}>{c.soumisLe}</Text>
                    </View>
                    <View style={styles.valDetailRow}>
                      <Text style={styles.valDetailLabel}>Licence</Text>
                      <Text style={styles.valDetailValue}>{c.licence}</Text>
                    </View>
                    {c.note ? (
                      <View style={styles.valDetailNote}>
                        <Ionicons
                          name="information-circle-outline"
                          size={14}
                          color={colors.muted}
                        />
                        <Text style={styles.valDetailNoteText}>{c.note}</Text>
                      </View>
                    ) : null}

                    {c.statut === 'en_attente' ? (
                      <View style={styles.valActions}>
                        <Pressable
                          onPress={() => valider(c.id, 'refuse')}
                          style={[styles.valBtn, styles.valBtnDanger]}
                        >
                          <Ionicons name="close" size={14} color={colors.danger} />
                          <Text style={styles.valBtnDangerText}>Refuser</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => valider(c.id, 'actif')}
                          style={[styles.valBtn, styles.valBtnPrimary]}
                        >
                          <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                          <Text style={styles.valBtnPrimaryText}>Valider</Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    padding: space.lg,
    gap: space.lg,
  },

  /* Page head */
  pageHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  title: { ...font.h2, color: colors.ink },
  lede: { ...font.body, color: colors.inkSoft, marginTop: 4 },

  /* Grille générique */
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },

  /* Cartes stats */
  statCard: {
    flexGrow: 1,
    flexBasis: 240,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: 4,
    ...shadow.soft,
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deltaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  deltaText: { fontFamily: 'Comfortaa_700Bold', fontSize: 11 },
  statValue: { fontFamily: 'Comfortaa_700Bold', fontSize: 26, color: colors.ink },
  statLabel: { ...font.small, fontSize: 12, color: colors.muted },

  /* Sparkline */
  spark: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 44,
    marginTop: space.sm,
  },
  sparkBar: { flex: 1, borderRadius: 3, minHeight: 6 },

  /* Panneau */
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.md,
    ...shadow.soft,
  },
  panelHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  panelTitle: { ...font.h3, color: colors.ink },
  panelSub: { ...font.small, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  linkBtnText: { fontFamily: 'Comfortaa_700Bold', fontSize: 12, color: colors.primary },

  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.md,
  },
  summaryItem: {
    flexGrow: 1,
    flexBasis: 140,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
    gap: 2,
  },
  summaryValue: { fontFamily: 'Comfortaa_700Bold', fontSize: 20, color: colors.ink },
  summaryLabel: { ...font.small, fontSize: 12, color: colors.muted },
  summaryDelta: {
    ...font.small,
    fontSize: 11,
    color: colors.calm,
    fontFamily: 'Comfortaa_700Bold',
    marginTop: 2,
  },
  summaryFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  summaryFootText: { ...font.small, fontSize: 11, color: colors.muted },

  /* Sections */
  section: { gap: space.md },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  sectionTitle: { ...font.h3, color: colors.ink },
  sectionLede: { ...font.small, fontSize: 13, color: colors.inkSoft, marginTop: 4 },

  /* Événements DPS */
  eventCard: {
    flexGrow: 1,
    flexBasis: 260,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: 4,
    ...shadow.soft,
  },
  eventIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  eventTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 14,
    color: colors.ink,
    lineHeight: 19,
  },
  eventMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  eventMeta: { ...font.small, fontSize: 12, color: colors.muted, flexShrink: 1 },
  eventFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: space.sm,
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },

  /* Groupes */
  groupCard: {
    flexGrow: 1,
    flexBasis: 260,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: space.sm,
    ...shadow.soft,
  },
  groupTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  groupIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupNom: { fontFamily: 'Comfortaa_700Bold', fontSize: 14, color: colors.ink },
  groupDesc: { ...font.small, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  groupFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.sm,
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  groupMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  groupMeta: { ...font.small, fontSize: 12, color: colors.muted },
  groupCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  groupCtaText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: colors.primary,
  },

  /* Validation — nouveau design */
  validationPanel: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.md,
    ...shadow.soft,
  },
  valHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  valHeadLeft: { flexDirection: 'row', alignItems: 'center', gap: space.md, flex: 1 },
  valIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  valTitle: { ...font.h3, color: colors.ink },
  valSub: { ...font.small, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  valCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.warningSoft,
  },
  valCountText: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: colors.warning },

  /* Segmented control */
  segment: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    padding: 4,
    gap: 4,
    borderRadius: 999,
    backgroundColor: colors.sand,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    flexWrap: 'wrap',
  },
  segItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 999,
  },
  segItemActive: { backgroundColor: colors.ink },
  segText: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 12, color: colors.inkSoft },
  segTextActive: { color: '#FFFFFF' },
  segCount: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sandDeep,
  },
  segCountActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
  segCountText: { fontFamily: 'Comfortaa_700Bold', fontSize: 10, color: colors.inkSoft },
  segCountTextActive: { color: '#FFFFFF' },

  /* Liste */
  valList: { gap: space.xs },
  valRow: {
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  valRowOpen: { borderColor: colors.primarySoft },
  valRowMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
  },
  valRowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valRowName: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: colors.ink },
  valRowMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  valRowMeta: { ...font.small, fontSize: 11, color: colors.muted },
  valRowSep: { ...font.small, fontSize: 11, color: colors.muted, opacity: 0.6 },

  valBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.sandDeep,
  },
  valBadgeActif: { backgroundColor: colors.calmSoft },
  valBadgeRefuse: { backgroundColor: colors.dangerSoft },
  valBadgeText: { fontFamily: 'Comfortaa_700Bold', fontSize: 10, color: colors.inkSoft },
  valBadgeTextActif: { color: colors.calm },
  valBadgeTextRefuse: { color: colors.danger },

  /* Détail déplié */
  valDetail: {
    paddingHorizontal: space.md,
    paddingBottom: space.md,
    gap: space.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.sand,
  },
  valDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  valDetailLabel: { ...font.small, fontSize: 12, color: colors.muted },
  valDetailValue: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 12, color: colors.ink },
  valDetailNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: space.xs,
    padding: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  valDetailNoteText: { ...font.small, fontSize: 12, color: colors.inkSoft, flex: 1 },

  valActions: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.md,
  },
  valBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: radius.md,
  },
  valBtnPrimary: { backgroundColor: colors.primary },
  valBtnPrimaryText: { fontFamily: 'Comfortaa_700Bold', fontSize: 12, color: '#FFFFFF' },
  valBtnDanger: { backgroundColor: colors.dangerSoft },
  valBtnDangerText: { fontFamily: 'Comfortaa_700Bold', fontSize: 12, color: colors.danger },

  /* État vide */
  valEmpty: {
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.xl,
  },
  valEmptyText: { ...font.small, fontSize: 13, color: colors.muted },
});