import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { T } from '@/components/ui/T';
import { doctors } from '@/lib/doctors';
import { ARTICLES } from '@/lib/sante';
import { colors, font, radius, shadow, space } from '@/theme';

/* ------------------------------------------------------------------ */
/*  Données de démo                                                    */
/* ------------------------------------------------------------------ */

const KPIS = [
  {
    key: 'users',
    label: 'Utilisateurs',
    value: '1 248',
    delta: '+12 %',
    positive: true,
    icon: 'people-outline' as const,
    spark: [12, 18, 15, 22, 28, 31, 37, 42],
    tint: colors.primary,
  },
  {
    key: 'consults',
    label: 'Consultations',
    value: '342',
    delta: '+8 %',
    positive: true,
    icon: 'medkit-outline' as const,
    spark: [20, 17, 24, 22, 30, 28, 35, 38],
    tint: colors.accent,
  },
  {
    key: 'articles',
    label: 'Articles',
    value: String(ARTICLES.length),
    delta: '+4',
    positive: true,
    icon: 'newspaper-outline' as const,
    spark: [4, 6, 7, 8, 10, 11, 13, 15],
    tint: colors.calm,
  },
  {
    key: 'doctors',
    label: 'Praticiens',
    value: String(doctors.length),
    delta: '+1',
    positive: true,
    icon: 'person-add-outline' as const,
    spark: [5, 6, 7, 7, 8, 8, 8, 8],
    tint: colors.warning,
  },
];

const VILLES = [
  { ville: 'Douala', part: 42 },
  { ville: 'Yaoundé', part: 31 },
  { ville: 'Bafoussam', part: 9 },
  { ville: 'Garoua', part: 8 },
  { ville: 'Buea', part: 6 },
  { ville: 'Autres', part: 4 },
];

const CONSULTATIONS_PAR_MOIS = [
  { mois: 'Juin', n: 28 },
  { mois: 'Juil', n: 32 },
  { mois: 'Août', n: 35 },
  { mois: 'Sept', n: 41 },
  { mois: 'Oct', n: 48 },
  { mois: 'Nov', n: 55 },
  { mois: 'Déc', n: 62 },
];

const TOP_ARTICLES = ARTICLES.slice(0, 5).map((a) => ({
  titre: a.titre,
  categorie: a.categorie,
  vues: a.vues,
  likes: a.likes,
}));

const REPARTITION_STATUTS = [
  { label: 'Actifs', value: 62, color: colors.primary },
  { label: 'En attente', value: 18, color: colors.warning },
  { label: 'Refusés', value: 8, color: colors.danger },
  { label: 'Désactivés', value: 12, color: colors.muted },
];

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function AdminStats() {
  const maxConsult = Math.max(...CONSULTATIONS_PAR_MOIS.map((c) => c.n));

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View>
        <T style={styles.title}>Statistiques</T>
        <T style={styles.lede}>
          Vue d’ensemble de la plateforme — données au 16 décembre 2026.
        </T>
      </View>

      {/* KPI Grid */}
      <View style={styles.grid}>
        {KPIS.map((k) => (
          <KpiCard key={k.key} kpi={k} />
        ))}
      </View>

      {/* Consultations par mois */}
      <View style={styles.panel}>
        <View style={styles.panelHead}>
          <T style={styles.panelTitle}>Consultations par mois</T>
          <T style={styles.panelSub}>7 derniers mois</T>
        </View>
        <View style={styles.bars}>
          {CONSULTATIONS_PAR_MOIS.map((c) => {
            const h = Math.max(8, (c.n / maxConsult) * 100);
            return (
              <View key={c.mois} style={styles.barCol}>
                <Text style={styles.barValue}>{c.n}</Text>
                <View style={[styles.barFill, { height: h }]} />
                <Text style={styles.barLabel}>{c.mois}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Deux colonnes : villes + statuts */}
      <View style={styles.twoCols}>
        {/* Villes */}
        <View style={[styles.panel, styles.colWide]}>
          <View style={styles.panelHead}>
            <T style={styles.panelTitle}>Répartition géographique</T>
            <T style={styles.panelSub}>% des utilisateurs</T>
          </View>
          <View style={styles.villes}>
            {VILLES.map((v) => (
              <View key={v.ville} style={styles.villeRow}>
                <Text style={styles.villeLabel}>{v.ville}</Text>
                <View style={styles.villeTrack}>
                  <View style={[styles.villeFill, { width: `${v.part}%` }]} />
                </View>
                <Text style={styles.villeValue}>{v.part}%</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Statuts des comptes */}
        <View style={styles.colNarrow}>
          <View style={styles.panel}>
            <View style={styles.panelHead}>
              <T style={styles.panelTitle}>Comptes par statut</T>
            </View>
            <View style={styles.donutWrap}>
              <DonutChart data={REPARTITION_STATUTS} />
              <View style={styles.legend}>
                {REPARTITION_STATUTS.map((s) => (
                  <View key={s.label} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                    <Text style={styles.legendLabel}>{s.label}</Text>
                    <Text style={styles.legendValue}>{s.value}%</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Top articles */}
      <View style={styles.panel}>
        <View style={styles.panelHead}>
          <T style={styles.panelTitle}>Articles les plus consultés</T>
        </View>
        <View style={styles.topList}>
          {TOP_ARTICLES.map((a, i) => (
            <View key={a.titre} style={styles.topRow}>
              <Text style={styles.topRank}>{i + 1}</Text>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.topTitre} numberOfLines={1}>
                  {a.titre}
                </Text>
                <Text style={styles.topMeta}>{a.categorie}</Text>
              </View>
              <View style={styles.topStats}>
                <Ionicons name="eye-outline" size={12} color={colors.muted} />
                <Text style={styles.topStat}>{a.vues}</Text>
                <Ionicons
                  name="heart-outline"
                  size={12}
                  color={colors.muted}
                  style={{ marginLeft: 10 }}
                />
                <Text style={styles.topStat}>{a.likes}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  KPI Card                                                           */
/* ------------------------------------------------------------------ */

function KpiCard({ kpi }: { kpi: (typeof KPIS)[number] }) {
  const max = Math.max(...kpi.spark);
  const min = Math.min(...kpi.spark);
  const range = max - min || 1;

  return (
    <View style={styles.kpiCard}>
      <View style={styles.kpiTop}>
        <View style={[styles.kpiIcon, { backgroundColor: `${kpi.tint}18` }]}>
          <Ionicons name={kpi.icon} size={16} color={kpi.tint} />
        </View>
        <View
          style={[
            styles.kpiDelta,
            { backgroundColor: kpi.positive ? colors.calmSoft : colors.dangerSoft },
          ]}
        >
          <Ionicons
            name={kpi.positive ? 'trending-up' : 'trending-down'}
            size={11}
            color={kpi.positive ? colors.calm : colors.danger}
          />
          <Text
            style={[
              styles.kpiDeltaText,
              { color: kpi.positive ? colors.calm : colors.danger },
            ]}
          >
            {kpi.delta}
          </Text>
        </View>
      </View>

      <Text style={styles.kpiValue}>{kpi.value}</Text>
      <T style={styles.kpiLabel}>{kpi.label}</T>

      <View style={styles.spark}>
        {kpi.spark.map((v, i) => {
          const h = 6 + ((v - min) / range) * 28;
          return (
            <View
              key={i}
              style={[
                styles.sparkBar,
                {
                  height: h,
                  backgroundColor: kpi.tint,
                  opacity: 0.35 + (i / kpi.spark.length) * 0.65,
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
/*  Donut simplifié (barres empilées horizontales)                     */
/* ------------------------------------------------------------------ */

function DonutChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <View style={styles.donut}>
      {data.map((d) => (
        <View
          key={d.label}
          style={{
            width: `${(d.value / total) * 100}%`,
            backgroundColor: d.color,
            height: 14,
          }}
        />
      ))}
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

  title: { ...font.h2, color: colors.ink },
  lede: { ...font.body, color: colors.inkSoft, marginTop: 4 },

  /* KPI */
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  kpiCard: {
    flexGrow: 1,
    flexBasis: 220,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: 4,
    ...shadow.soft,
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  kpiIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiDelta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  kpiDeltaText: { fontFamily: 'Comfortaa_700Bold', fontSize: 11 },
  kpiValue: { fontFamily: 'Comfortaa_700Bold', fontSize: 26, color: colors.ink },
  kpiLabel: { ...font.small, fontSize: 12, color: colors.muted },

  spark: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 34,
    marginTop: space.sm,
  },
  sparkBar: { flex: 1, borderRadius: 3, minHeight: 4 },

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
  panelHead: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  panelTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  panelSub: { ...font.small, fontSize: 11, color: colors.muted, opacity: 0.7 },

  /* Bars consultations */
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.sm,
    height: 160,
  },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barValue: { ...font.small, fontSize: 11, color: colors.inkSoft, fontFamily: 'Comfortaa_700Bold' },
  barFill: {
    width: '60%',
    maxWidth: 44,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  barLabel: { ...font.small, fontSize: 11, color: colors.muted },

  /* 2 colonnes */
  twoCols: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap' },
  colWide: { flex: 2, minWidth: 280 },
  colNarrow: { flex: 1, minWidth: 240 },

  /* Villes */
  villes: { gap: space.sm },
  villeRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  villeLabel: { ...font.small, fontSize: 12, color: colors.inkSoft, width: 80 },
  villeTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.sandDeep,
    overflow: 'hidden',
  },
  villeFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 4 },
  villeValue: {
    ...font.small,
    fontSize: 12,
    color: colors.muted,
    width: 40,
    textAlign: 'right',
  },

  /* Donut + légende */
  donutWrap: { gap: space.md },
  donut: {
    flexDirection: 'row',
    height: 14,
    borderRadius: 7,
    overflow: 'hidden',
  },
  legend: { gap: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendLabel: { ...font.small, fontSize: 12, color: colors.inkSoft, flex: 1 },
  legendValue: { fontFamily: 'Comfortaa_700Bold', fontSize: 12, color: colors.ink },

  /* Top articles */
  topList: { gap: 4 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  topRank: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 13,
    color: colors.muted,
    width: 22,
  },
  topTitre: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: colors.ink },
  topMeta: { ...font.small, fontSize: 11, color: colors.muted, marginTop: 2 },
  topStats: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  topStat: { ...font.small, fontSize: 11, color: colors.inkSoft },
});