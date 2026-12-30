import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Master } from '@/components/layout';
import { T } from '@/components/ui/T';
import { doctors, specialties, type Doctor, type SpecialtyFilter } from '@/lib/doctors';
import type { IconName } from '@/lib/navigation';
import { useTriage } from '@/store';
import { colors, font, radius, shadow, space } from '@/theme';

const WIDE_MIN = 1000;

export default function DoctorsScreen() {
  const router = useRouter();
  const { selectDoctor, result } = useTriage();
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_MIN;

  /* ---------- Filtres ---------- */
  const [specialty, setSpecialty] = useState<SpecialtyFilter>('Tous');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [city, setCity] = useState<string | null>(null);
  const [language, setLanguage] = useState<string | null>(null);

  /* ---------- Dérivés ---------- */
  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const d of doctors) set.add(d.city);
    return Array.from(set).sort();
  }, []);

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const d of doctors) for (const l of d.languages) set.add(l);
    return Array.from(set).sort();
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { Tous: doctors.length };
    for (const d of doctors) map[d.specialty] = (map[d.specialty] ?? 0) + 1;
    return map;
  }, []);

  const list = useMemo(() => {
    const filtered = doctors.filter((d) => {
      if (specialty !== 'Tous' && d.specialty !== specialty) return false;
      if (onlyAvailable && !d.availableNow) return false;
      if (city && d.city !== city) return false;
      if (language && !d.languages.includes(language)) return false;
      return true;
    });
    return [...filtered].sort(
      (a, b) => Number(b.availableNow) - Number(a.availableNow),
    );
  }, [specialty, onlyAvailable, city, language]);

  const availableNow = list.filter((d) => d.availableNow).length;
  const featured = useMemo(
    () => list.find((d) => d.availableNow) ?? list[0],
    [list],
  );
  const rest = useMemo(
    () => list.filter((d) => d.id !== featured?.id),
    [list, featured],
  );

  const filtersActive =
    specialty !== 'Tous' || onlyAvailable || !!city || !!language;

  const resetFilters = () => {
    setSpecialty('Tous');
    setOnlyAvailable(false);
    setCity(null);
    setLanguage(null);
  };

  const openDoctor = (doctor: Doctor) => {
    selectDoctor(doctor.id);
    router.push({
      pathname: '/consultation/[id]',
      params: { id: doctor.id },
    });
  };

  /* ---------- Rendu ---------- */
  return (
    <Master title="Médecins">
      <View style={styles.container}>
        {/* ---------- Hero ---------- */}
        <View style={styles.hero}>
          <T style={styles.heroTitle}>Trouver un médecin</T>
          <T style={styles.heroLede}>
            {result?.level === 'consultation'
              ? 'Ton évaluation suggère un avis médical. Choisis un praticien, il recevra le résumé de tes réponses.'
              : 'Choisis un praticien et envoie-lui le résumé de ton évaluation.'}
          </T>
          <View style={styles.statsRow}>
            <StatChip icon="people-outline" label={`${doctors.length} praticiens`} />
            <StatChip
              icon="ellipse"
              label={`${availableNow} disponible${availableNow > 1 ? 's' : ''}`}
              highlight
            />
            <StatChip
              icon="medical-outline"
              label={`${specialties.length - 1} spécialités`}
            />
          </View>
        </View>

        {/* ---------- Layout principal ---------- */}
        <View style={[styles.layout, isWide && styles.layoutWide]}>
          {/* ===== Filtre latéral (desktop) OU chips (mobile) ===== */}
          {isWide ? (
            <View style={styles.sidebar}>
              <SidebarFilters
                specialty={specialty}
                onSpecialty={setSpecialty}
                counts={counts}
                onlyAvailable={onlyAvailable}
                onOnlyAvailable={setOnlyAvailable}
                city={city}
                onCity={setCity}
                cities={cities}
                language={language}
                onLanguage={setLanguage}
                languages={languages}
                filtersActive={filtersActive}
                onReset={resetFilters}
                resultCount={list.length}
              />
            </View>
          ) : (
            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filters}
              >
                {specialties.map((item) => {
                  const active = specialty === item;
                  const count = counts[item] ?? 0;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setSpecialty(item)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <T
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {item}
                      </T>
                      <View
                        style={[
                          styles.chipCount,
                          active && styles.chipCountActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipCountText,
                            active && styles.chipCountTextActive,
                          ]}
                        >
                          {count}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.mobileFiltersRow}>
                <Pressable
                  onPress={() => setOnlyAvailable((v) => !v)}
                  style={[
                    styles.mobileToggle,
                    onlyAvailable && styles.mobileToggleOn,
                  ]}
                >
                  <Ionicons
                    name="ellipse"
                    size={9}
                    color={onlyAvailable ? '#FFFFFF' : colors.calm}
                  />
                  <T
                    style={[
                      styles.mobileToggleText,
                      onlyAvailable && styles.mobileToggleTextOn,
                    ]}
                  >
                    Disponible
                  </T>
                </Pressable>

                <Pressable
                  onPress={() => setCity(null)}
                  style={[
                    styles.mobileToggle,
                    city && styles.mobileToggleOn,
                  ]}
                >
                  <Ionicons
                    name="location-outline"
                    size={13}
                    color={city ? '#FFFFFF' : colors.inkSoft}
                  />
                  <T
                    style={[
                      styles.mobileToggleText,
                      city && styles.mobileToggleTextOn,
                    ]}
                  >
                    {city ?? 'Toutes les villes'}
                  </T>
                </Pressable>

                {filtersActive ? (
                  <Pressable onPress={resetFilters} style={styles.mobileReset}>
                    <Ionicons
                      name="close-circle"
                      size={14}
                      color={colors.danger}
                    />
                    <T style={styles.mobileResetText}>Réinitialiser</T>
                  </Pressable>
                ) : null}
              </View>
            </View>
          )}

          {/* ===== Contenu ===== */}
          <View style={styles.main}>
            {/* Carte « recommandé » */}
            {featured ? (
              <Pressable
                onPress={() => openDoctor(featured)}
                style={({ pressed }) => [
                  styles.featured,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.featuredBadge}>
                  <Ionicons name="sparkles" size={11} color="#FFFFFF" />
                  <T style={styles.featuredBadgeText}>Recommandé</T>
                </View>

                <View style={styles.featuredBody}>
                  <View style={styles.featuredAvatarWrap}>
                    <Image
                      source={{ uri: featured.avatar }}
                      style={styles.featuredAvatar}
                    />
                    {featured.availableNow ? (
                      <View style={styles.onlineDot} />
                    ) : null}
                  </View>
                  <View style={styles.featuredInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.featuredName} numberOfLines={1}>
                        {featured.name}
                      </Text>
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={colors.primary}
                      />
                    </View>
                    <Text style={styles.meta}>
                      {featured.specialty} · {featured.city}
                    </Text>
                    <View style={styles.featuredRating}>
                      <Ionicons name="star" size={11} color={colors.accent} />
                      <Text style={styles.ratingValue}>
                        {featured.rating.toFixed(1)}
                      </Text>
                      <T style={styles.ratingCount}>
                        {`(${featured.reviews} avis)`}
                      </T>
                    </View>
                  </View>
                </View>

                <Text style={styles.featuredBio} numberOfLines={2}>
                  {featured.bio}
                </Text>

                <View style={styles.featuredFooter}>
                  <View style={styles.facilityRow}>
                    <Ionicons
                      name="business-outline"
                      size={12}
                      color={colors.muted}
                    />
                    <Text style={styles.facility} numberOfLines={1}>
                      {featured.facility}
                    </Text>
                  </View>
                  <View style={styles.ctaRow}>
                    <T style={styles.ctaText}>Prendre rendez-vous</T>
                    <Ionicons
                      name="arrow-forward"
                      size={13}
                      color={colors.primary}
                    />
                  </View>
                </View>
              </Pressable>
            ) : null}

            {/* Grille de cartes */}
            <View style={[styles.list, isWide && styles.listWide]}>
              {rest.map((doctor) => (
                <Pressable
                  key={doctor.id}
                  onPress={() => openDoctor(doctor)}
                  style={({ pressed }) => [
                    styles.card,
                    isWide && styles.cardWide,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.avatarWrap}>
                      <Image
                        source={{ uri: doctor.avatar }}
                        style={styles.avatar}
                      />
                      {doctor.availableNow ? (
                        <View style={styles.onlineDot} />
                      ) : null}
                    </View>
                    <View style={styles.identity}>
                      <View style={styles.nameRow}>
                        <Text style={styles.name} numberOfLines={1}>
                          {doctor.name}
                        </Text>
                        <Ionicons
                          name="checkmark-circle"
                          size={13}
                          color={colors.primary}
                        />
                      </View>
                      <Text style={styles.meta}>
                        {doctor.specialty} · {doctor.city}
                      </Text>
                    </View>
                    <View style={styles.ratingBox}>
                      <Ionicons name="star" size={11} color={colors.accent} />
                      <Text style={styles.ratingValue}>
                        {doctor.rating.toFixed(1)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.facilityRow}>
                    <Ionicons
                      name="business-outline"
                      size={11}
                      color={colors.muted}
                    />
                    <Text style={styles.facility} numberOfLines={1}>
                      {doctor.facility}
                    </Text>
                  </View>

                  <Text style={styles.bio} numberOfLines={2}>
                    {doctor.bio}
                  </Text>

                  <View style={styles.langRow}>
                    {doctor.languages.map((lang) => (
                      <View key={lang} style={styles.langPill}>
                        <Text style={styles.langPillText}>{lang}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.cardFooter}>
                    <View
                      style={[
                        styles.availability,
                        doctor.availableNow && styles.availabilityOn,
                      ]}
                    >
                      <View
                        style={[
                          styles.availabilityDot,
                          doctor.availableNow && styles.availabilityDotOn,
                        ]}
                      />
                      <T
                        style={[
                          styles.availabilityText,
                          doctor.availableNow && styles.availabilityTextOn,
                        ]}
                        numberOfLines={1}
                      >
                        {doctor.availability}
                      </T>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={colors.muted}
                    />
                  </View>
                </Pressable>
              ))}
            </View>

            {/* État vide */}
            {list.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons
                  name="search-outline"
                  size={32}
                  color={colors.muted}
                />
                <T style={styles.emptyTitle}>Aucun médecin trouvé</T>
                <T style={styles.emptyText}>
                  Essaie une autre spécialité ou réinitialise les filtres.
                </T>
                <Pressable onPress={resetFilters} style={styles.emptyReset}>
                  <T style={styles.emptyResetText}>Réinitialiser</T>
                </Pressable>
              </View>
            ) : null}

            <T style={styles.note}>
              Médecins de démonstration. Les profils réels seront vérifiés
              (ordre des médecins, diplôme) avant publication.
            </T>
          </View>
        </View>
      </View>
    </Master>
  );
}

/* ------------------------------------------------------------------ */
/*  Filtre latéral                                                     */
/* ------------------------------------------------------------------ */

function SidebarFilters({
  specialty,
  onSpecialty,
  counts,
  onlyAvailable,
  onOnlyAvailable,
  city,
  onCity,
  cities,
  language,
  onLanguage,
  languages,
  filtersActive,
  onReset,
  resultCount,
}: {
  specialty: SpecialtyFilter;
  onSpecialty: (s: SpecialtyFilter) => void;
  counts: Record<string, number>;
  onlyAvailable: boolean;
  onOnlyAvailable: (v: boolean) => void;
  city: string | null;
  onCity: (c: string | null) => void;
  cities: string[];
  language: string | null;
  onLanguage: (l: string | null) => void;
  languages: string[];
  filtersActive: boolean;
  onReset: () => void;
  resultCount: number;
}) {
  return (
    <View style={styles.sideCard}>
      <View style={styles.sideHeader}>
        <Ionicons name="options-outline" size={16} color={colors.primary} />
        <T style={styles.sideTitle}>Filtres</T>
      </View>

      {/* Spécialité */}
      <View style={styles.sideSection}>
        <T style={styles.sideSectionTitle}>Spécialité</T>
        <View style={styles.sideOptions}>
          {specialties.map((item) => {
            const active = specialty === item;
            const count = counts[item] ?? 0;
            return (
              <Pressable
                key={item}
                onPress={() => onSpecialty(item)}
                style={[styles.sideOption, active && styles.sideOptionOn]}
              >
                <T
                  style={[
                    styles.sideOptionText,
                    active && styles.sideOptionTextOn,
                  ]}
                >
                  {item}
                </T>
                <View
                  style={[
                    styles.sideOptionCount,
                    active && styles.sideOptionCountOn,
                  ]}
                >
                  <Text
                    style={[
                      styles.sideOptionCountText,
                      active && styles.sideOptionCountTextOn,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Disponibilité */}
      <View style={styles.sideSection}>
        <T style={styles.sideSectionTitle}>Disponibilité</T>
        <Pressable
          onPress={() => onOnlyAvailable(!onlyAvailable)}
          style={styles.sideSwitchRow}
        >
          <View
            style={[
              styles.sideCheckbox,
              onlyAvailable && styles.sideCheckboxOn,
            ]}
          >
            {onlyAvailable ? (
              <Ionicons name="checkmark" size={13} color="#FFFFFF" />
            ) : null}
          </View>
          <T style={styles.sideSwitchLabel}>Disponible maintenant</T>
        </Pressable>
      </View>

      {/* Ville */}
      <View style={styles.sideSection}>
        <T style={styles.sideSectionTitle}>Ville</T>
        <View style={styles.sideOptions}>
          <Pressable
            onPress={() => onCity(null)}
            style={[styles.sideOption, !city && styles.sideOptionOn]}
          >
            <T
              style={[
                styles.sideOptionText,
                !city && styles.sideOptionTextOn,
              ]}
            >
              Toutes
            </T>
          </Pressable>
          {cities.map((c) => {
            const active = city === c;
            return (
              <Pressable
                key={c}
                onPress={() => onCity(c)}
                style={[styles.sideOption, active && styles.sideOptionOn]}
              >
                <T
                  style={[
                    styles.sideOptionText,
                    active && styles.sideOptionTextOn,
                  ]}
                >
                  {c}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Langue */}
      <View style={styles.sideSection}>
        <T style={styles.sideSectionTitle}>Langue</T>
        <View style={styles.sideOptions}>
          <Pressable
            onPress={() => onLanguage(null)}
            style={[styles.sideOption, !language && styles.sideOptionOn]}
          >
            <T
              style={[
                styles.sideOptionText,
                !language && styles.sideOptionTextOn,
              ]}
            >
              Toutes
            </T>
          </Pressable>
          {languages.map((l) => {
            const active = language === l;
            return (
              <Pressable
                key={l}
                onPress={() => onLanguage(l)}
                style={[styles.sideOption, active && styles.sideOptionOn]}
              >
                <T
                  style={[
                    styles.sideOptionText,
                    active && styles.sideOptionTextOn,
                  ]}
                >
                  {l}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Résultat + reset */}
      <View style={styles.sideFooter}>
        <T style={styles.sideResult}>
          {`${resultCount} résultat${resultCount > 1 ? 's' : ''}`}
        </T>
        {filtersActive ? (
          <Pressable onPress={onReset} style={styles.sideReset}>
            <Ionicons name="refresh" size={13} color={colors.danger} />
            <T style={styles.sideResetText}>Réinitialiser</T>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Chip statistique                                                   */
/* ------------------------------------------------------------------ */

function StatChip({
  icon,
  label,
  highlight,
}: {
  icon: IconName;
  label: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.statChip, highlight && styles.statChipHighlight]}>
      <Ionicons
        name={icon}
        size={12}
        color={highlight ? colors.calm : colors.inkSoft}
      />
      <T
        style={[
          styles.statChipText,
          highlight && styles.statChipTextHighlight,
        ]}
      >
        {label}
      </T>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 1240, // ⬅️ élargi (avant 1100)
    alignSelf: 'center',
    paddingTop: space.sm,
    paddingHorizontal: space.md,
  },

  /* Hero */
  hero: { gap: space.sm },
  heroTitle: { ...font.h1, color: colors.ink },
  heroLede: { ...font.body, color: colors.inkSoft, lineHeight: 22 },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.xs,
    marginTop: space.sm,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  statChipHighlight: {
    backgroundColor: colors.calmSoft,
    borderColor: colors.calmSoft,
  },
  statChipText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 11,
    color: colors.inkSoft,
  },
  statChipTextHighlight: { color: colors.calm },

  /* Layout */
  layout: { marginTop: space.lg, gap: space.lg },
  layoutWide: { flexDirection: 'row', alignItems: 'flex-start' },
  sidebar: { width: 280, flexShrink: 0 },
  main: { flex: 1, minWidth: 0 },

  /* Chips (mobile) */
  filters: { gap: space.sm, paddingBottom: space.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 13,
    color: colors.inkSoft,
  },
  chipTextActive: { color: '#FFFFFF' },
  chipCount: {
    minWidth: 22,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: colors.sandDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipCountActive: { backgroundColor: 'rgba(255,255,255,0.22)' },
  chipCountText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 10,
    color: colors.inkSoft,
  },
  chipCountTextActive: { color: '#FFFFFF' },

  mobileFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    marginBottom: space.md,
  },
  mobileToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  mobileToggleOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  mobileToggleText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 12,
    color: colors.inkSoft,
  },
  mobileToggleTextOn: { color: '#FFFFFF' },
  mobileReset: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  mobileResetText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.danger,
  },

  /* Carte « recommandé » */
  featured: {
    position: 'relative',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.accent,
    padding: space.lg,
    paddingTop: space.lg + 8,
    gap: space.sm,
    marginBottom: space.md,
    ...shadow.card,
  },
  featuredBadge: {
    position: 'absolute',
    top: 0,
    left: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.accent,
    transform: [{ translateY: -8 }],
  },
  featuredBadgeText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  featuredBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  featuredAvatarWrap: { position: 'relative' },
  featuredAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.accentSoft,
  },
  featuredInfo: { flex: 1, minWidth: 0 },
  featuredName: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 16,
    color: colors.ink,
    flexShrink: 1,
  },
  featuredRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  featuredBio: {
    ...font.small,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 19,
  },
  featuredFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    marginTop: 4,
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ctaText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.primary,
  },

  /* Liste */
  list: { gap: space.md },
  listWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: space.md,
  },

  /* Carte médecin */
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: space.sm,
    ...shadow.soft,
  },
  cardWide: { width: '48.5%' },
  pressed: { opacity: 0.92 },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.primarySoft,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.calm,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  identity: { flex: 1, minWidth: 0 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 15,
    color: colors.ink,
    flexShrink: 1,
  },
  meta: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingValue: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.accent,
  },
  ratingCount: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
  },

  facilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  facility: {
    ...font.small,
    fontSize: 12,
    color: colors.muted,
    flexShrink: 1,
  },

  bio: {
    ...font.small,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 19,
  },

  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 2,
  },
  langPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.sand,
  },
  langPillText: {
    fontFamily: 'Comfortaa_500Medium',
    fontSize: 10,
    color: colors.inkSoft,
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    marginTop: 2,
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  availability: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  availabilityOn: {},
  availabilityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.muted,
  },
  availabilityDotOn: { backgroundColor: colors.calm },
  availabilityText: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    flexShrink: 1,
  },
  availabilityTextOn: { color: colors.calm },

  /* État vide */
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.xxxl,
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    marginTop: space.md,
  },
  emptyTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 15,
    color: colors.ink,
  },
  emptyText: {
    ...font.small,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  emptyReset: {
    marginTop: space.sm,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  emptyResetText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: '#FFFFFF',
  },

  /* Filtre latéral */
  sideCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: space.lg,
    ...shadow.soft,
  },
  sideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sideTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 15,
    color: colors.ink,
  },
  sideSection: { gap: space.sm },
  sideSectionTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sideOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sideOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.sand,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  sideOptionOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sideOptionText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 12,
    color: colors.inkSoft,
  },
  sideOptionTextOn: { color: '#FFFFFF' },
  sideOptionCount: {
    minWidth: 20,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideOptionCountOn: { backgroundColor: 'rgba(255,255,255,0.22)' },
  sideOptionCountText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 10,
    color: colors.inkSoft,
  },
  sideOptionCountTextOn: { color: '#FFFFFF' },

  sideSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sideCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  sideCheckboxOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sideSwitchLabel: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 13,
    color: colors.ink,
  },

  sideFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  sideResult: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.muted,
  },
  sideReset: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sideResetText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.danger,
  },

  /* Note */
  note: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    marginTop: space.xl,
    lineHeight: 17,
  },
});