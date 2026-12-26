import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { Master } from "@/components/layout";
import { T } from "@/components/ui/T";
import { colors, font, radius, shadow, space } from "@/theme";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type SousDirectionDPS =
  | "sante-mentale"
  | "nutrition"
  | "hygiene"
  | "communication";

type EtapeProgramme = { heure: string; titre: string };

type Promoteur = { nom: string; poste: string; photo: string };

type Campagne = {
  id: string;
  titre: string;
  description: string;
  cover: string;
  lieu: string;
  ville: string;
  date: string; // YYYY-MM-DD
  heure: string;
  dureeMinutes: number;
  participants: number;
  capacite?: number;
  sousDirection: SousDirectionDPS;
  programme: EtapeProgramme[];
  promoteur: Promoteur;
  partenaires: string[];
  inscrit?: boolean;
  featured?: boolean;
  note?: number;
};

/* ------------------------------------------------------------------ */
/*  Données de démo                                                    */
/* ------------------------------------------------------------------ */

const DEMO: Campagne[] = [
  {
    id: "e1",
    titre: "Campagne de vaccination rougeole",
    description:
      "Vaccination gratuite pour les enfants de 9 mois à 5 ans dans 12 centres de Yaoundé.",
    cover:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70",
    lieu: "12 centres de santé",
    ville: "Yaoundé",
    date: "2026-12-10",
    heure: "08:00",
    dureeMinutes: 540,
    participants: 4200,
    sousDirection: "communication",
    featured: true,
    note: 4.9,
    promoteur: {
      nom: "Dr Amina Ngo Bell",
      poste: "Directrice de la Promotion de la Santé",
      photo:
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=70",
    },
    partenaires: ["OMS", "UNICEF", "Croix-Rouge camerounaise"],
    programme: [
      { heure: "08:00", titre: "Accueil et enregistrement" },
      { heure: "08:30", titre: "Vaccination des enfants" },
      { heure: "12:00", titre: "Pause déjeuner" },
      { heure: "16:30", titre: "Clôture et bilan" },
    ],
  },
  {
    id: "e2",
    titre: "Journée dépistage diabète & HTA",
    description:
      "Dépistage gratuit du diabète et de l’hypertension à l’hôpital Laquintinie.",
    cover:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70",
    lieu: "Hôpital Laquintinie",
    ville: "Douala",
    date: "2026-12-06",
    heure: "08:30",
    dureeMinutes: 450,
    participants: 860,
    capacite: 1000,
    sousDirection: "nutrition",
    featured: true,
    note: 4.7,
    promoteur: {
      nom: "Dr Paul Essomba",
      poste: "Cardiologue, CHU de Yaoundé",
      photo:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=70",
    },
    partenaires: [
      "Hôpital Laquintinie",
      "Association des diabétiques du Cameroun",
    ],
    programme: [
      { heure: "08:30", titre: "Accueil" },
      { heure: "09:00", titre: "Mesure glycémie et tension" },
      { heure: "11:00", titre: "Consultation avec un médecin" },
      { heure: "14:00", titre: "Atelier alimentation" },
    ],
  },
  {
    id: "e3",
    titre: "Atelier prévention paludisme",
    description:
      "Sensibilisation des élèves des écoles primaires aux gestes de prévention.",
    cover:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=70",
    lieu: "Écoles primaires",
    ville: "Garoua",
    date: "2026-12-02",
    heure: "09:00",
    dureeMinutes: 180,
    participants: 1340,
    sousDirection: "hygiene",
    note: 4.5,
    promoteur: {
      nom: "Carnel Tchoumi",
      poste: "Chargé de prévention, DPS Minsanté",
      photo:
        "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=70",
    },
    partenaires: ["Ministère de l’Éducation", "UNICEF"],
    programme: [
      { heure: "09:00", titre: "Présentation du paludisme" },
      { heure: "10:00", titre: "Atelier moustiquaire" },
      { heure: "11:00", titre: "Jeux éducatifs" },
    ],
  },
  {
    id: "e4",
    titre: "Journée portes ouvertes maternité",
    description:
      "Échographies, conseils nutrition, préparation à l’accouchement. Entrée gratuite.",
    cover:
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70",
    lieu: "CHU de Yaoundé",
    ville: "Yaoundé",
    date: "2027-01-15",
    heure: "09:00",
    dureeMinutes: 480,
    participants: 87,
    capacite: 120,
    sousDirection: "sante-mentale",
    featured: true,
    note: 4.8,
    promoteur: {
      nom: "Dr Estelle Mballa",
      poste: "Gynécologue-obstétricienne",
      photo:
        "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=200&q=70",
    },
    partenaires: ["CHU de Yaoundé", "Association des sages-femmes"],
    programme: [
      { heure: "09:00", titre: "Café d’accueil" },
      { heure: "09:30", titre: "Échographies gratuites" },
      { heure: "11:00", titre: "Atelier nutrition" },
      { heure: "14:00", titre: "Préparation à l’accouchement" },
    ],
  },
  {
    id: "e5",
    titre: "Atelier nutrition & diabète",
    description:
      "Atelier pratique pour composer des repas équilibrés à petit budget.",
    cover:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=70",
    lieu: "Centre Bonanjo",
    ville: "Douala",
    date: "2027-01-22",
    heure: "14:00",
    dureeMinutes: 150,
    participants: 34,
    capacite: 50,
    sousDirection: "nutrition",
    note: 4.6,
    promoteur: {
      nom: "Nadège Fotso",
      poste: "Nutritionniste",
      photo:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=70",
    },
    partenaires: ["Association des nutritionnistes du Cameroun"],
    programme: [
      { heure: "14:00", titre: "Accueil" },
      { heure: "14:15", titre: "Présentation des aliments locaux" },
      { heure: "15:00", titre: "Atelier cuisine" },
      { heure: "16:00", titre: "Dégustation et échanges" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const SOUS_DIRECTION_LABEL: Record<SousDirectionDPS, string> = {
  "sante-mentale": "Santé mentale",
  nutrition: "Nutrition & Diététique",
  hygiene: "Hygiène & Assainissement",
  communication: "Communication en Santé",
};

const SOUS_DIRECTION_COLOR: Record<SousDirectionDPS, string> = {
  "sante-mentale": "#8E6E3C",
  nutrition: colors.primary,
  hygiene: "#3A7CA5",
  communication: "#B5657E",
};

const SOUS_DIRECTION_ICON: Record<
  SousDirectionDPS,
  keyof typeof Ionicons.glyphMap
> = {
  "sante-mentale": "happy-outline",
  nutrition: "nutrition-outline",
  hygiene: "water-outline",
  communication: "megaphone-outline",
};

type Periode = "tous" | "a_venir" | "semaine" | "mois" | "passes";
type Tri = "date_asc" | "date_desc" | "popularite";

const PERIODES: { key: Periode; label: string }[] = [
  { key: "tous", label: "Tous" },
  { key: "a_venir", label: "À venir" },
  { key: "semaine", label: "Cette semaine" },
  { key: "mois", label: "Ce mois" },
  { key: "passes", label: "Passés" },
];

const TRIS: {
  key: Tri;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: "date_asc", label: "Date ↑", icon: "arrow-up" },
  { key: "date_desc", label: "Date ↓", icon: "arrow-down" },
  { key: "popularite", label: "Populaires", icon: "flame-outline" },
];

function formatDateFR(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function timerInfo(e: Campagne): {
  label: string;
  state: "upcoming" | "live" | "done";
} {
  const start = new Date(`${e.date}T${e.heure}:00`).getTime();
  const end = start + e.dureeMinutes * 60 * 1000;
  const now = Date.now();

  if (now < start) {
    const diff = start - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (days > 0) return { label: `Dans ${days} j`, state: "upcoming" };
    if (hours > 0) return { label: `Dans ${hours} h`, state: "upcoming" };
    return { label: `Dans ${mins} min`, state: "upcoming" };
  }
  if (now < end) {
    const diff = end - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) return { label: `En cours · ${hours} h`, state: "live" };
    return { label: `En cours · ${mins} min`, state: "live" };
  }
  const diff = now - end;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days > 0) return { label: `Terminé · ${days} j`, state: "done" };
  return { label: "Terminé", state: "done" };
}

function matchPeriode(e: Campagne, periode: Periode): boolean {
  if (periode === "tous") return true;
  const now = new Date();
  const start = new Date(`${e.date}T${e.heure}:00`);
  const end = new Date(start.getTime() + e.dureeMinutes * 60 * 1000);

  if (periode === "a_venir") return end.getTime() > now.getTime();
  if (periode === "passes") return end.getTime() <= now.getTime();

  if (periode === "semaine") {
    const day = now.getDay() === 0 ? 7 : now.getDay();
    const lundi = new Date(now);
    lundi.setDate(now.getDate() - (day - 1));
    lundi.setHours(0, 0, 0, 0);
    const dimanche = new Date(lundi);
    dimanche.setDate(lundi.getDate() + 6);
    dimanche.setHours(23, 59, 59, 999);
    return start >= lundi && start <= dimanche;
  }

  if (periode === "mois") {
    const debut = new Date(now.getFullYear(), now.getMonth(), 1);
    const fin = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    );
    return start >= debut && start <= fin;
  }

  return true;
}

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function CampagnesScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 1100;

  const [campagnes, setCampagnes] = useState<Campagne[]>(DEMO);
  const [periode, setPeriode] = useState<Periode>("tous");
  const [tri, setTri] = useState<Tri>("date_asc");
  const [sousDirection, setSousDirection] = useState<SousDirectionDPS | "tous">(
    "tous",
  );
  const [villesSelectionnees, setVillesSelectionnees] = useState<string[]>([]);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");

  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const villesDisponibles = useMemo(
    () => Array.from(new Set(campagnes.map((e) => e.ville))).sort(),
    [campagnes],
  );

  const toggleVille = (v: string) =>
    setVillesSelectionnees((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
    );

  const resetFiltres = () => {
    setPeriode("tous");
    setSousDirection("tous");
    setVillesSelectionnees([]);
    setQueryInput("");
    setQuery("");
    setTri("date_asc");
  };

  const submitSearch = () => {
    setQuery(queryInput.trim());
  };

  const clearSearch = () => {
    setQueryInput("");
    setQuery("");
  };

  const liste = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = campagnes.filter((e) => {
      if (sousDirection !== "tous" && e.sousDirection !== sousDirection)
        return false;
      if (!matchPeriode(e, periode)) return false;
      if (
        villesSelectionnees.length > 0 &&
        !villesSelectionnees.includes(e.ville)
      ) {
        return false;
      }
      if (
        q &&
        !e.titre.toLowerCase().includes(q) &&
        !e.lieu.toLowerCase().includes(q) &&
        !e.ville.toLowerCase().includes(q) &&
        !e.promoteur.nom.toLowerCase().includes(q) &&
        !SOUS_DIRECTION_LABEL[e.sousDirection].toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (tri === "popularite") return b.participants - a.participants;
      const da = new Date(`${a.date}T${a.heure}`).getTime();
      const db = new Date(`${b.date}T${b.heure}`).getTime();
      return tri === "date_asc" ? da - db : db - da;
    });
  }, [campagnes, periode, tri, sousDirection, villesSelectionnees, query]);

  const featured = useMemo(
    () => campagnes.filter((e) => e.featured && timerInfo(e).state !== "done"),
    [campagnes],
  );

  const toggleInscription = (id: string) =>
    setCampagnes((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              inscrit: !e.inscrit,
              participants: e.participants + (e.inscrit ? -1 : 1),
            }
          : e,
      ),
    );

  const filtresActifs =
    periode !== "tous" ||
    sousDirection !== "tous" ||
    villesSelectionnees.length > 0 ||
    query.trim().length > 0;

  return (
    <Master title="Campagnes de santé">
      <View style={styles.pageRoot}>
        {/* Sidebar sticky sur desktop */}
        {isWide ? (
          <View style={styles.sidebarFixed}>
            <FiltersSidebar
              sousDirection={sousDirection}
              setSousDirection={setSousDirection}
              villesDisponibles={villesDisponibles}
              villesSelectionnees={villesSelectionnees}
              toggleVille={toggleVille}
              periode={periode}
              setPeriode={setPeriode}
              filtresActifs={filtresActifs}
              resetFiltres={resetFiltres}
            />
          </View>
        ) : null}

        {/* Colonne principale scrollable */}
        <ScrollView
          style={styles.mainScroll}
          contentContainerStyle={styles.mainScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* En-tête */}
          <View style={styles.hero}>
            <View style={styles.eyebrowRow}>
              <View style={styles.eyebrowDot} />
              <T style={styles.eyebrow}>AGENDA SANTÉ · DPS MINSANTÉ</T>
            </View>
            <T style={styles.heroTitle}>Campagnes de santé</T>
            <T style={styles.heroLede}>
              Campagnes de vaccination, dépistages gratuits, ateliers de
              prévention et actions de promotion de la santé.
            </T>
          </View>

          {/* Carrousel */}
          {featured.length > 0 ? (
            <EventCarousel
              events={featured}
              onToggle={toggleInscription}
              isWide={isWide}
            />
          ) : null}

          {/* Sur mobile : filtres compacts */}
          {!isWide ? (
            <FiltersCompact
              sousDirection={sousDirection}
              setSousDirection={setSousDirection}
              villesDisponibles={villesDisponibles}
              villesSelectionnees={villesSelectionnees}
              toggleVille={toggleVille}
              periode={periode}
              setPeriode={setPeriode}
              filtresActifs={filtresActifs}
              resetFiltres={resetFiltres}
            />
          ) : null}

          {/* Ligne 1 : compteur */}
          <View style={styles.resultsHeader}>
            <T style={styles.resultsCount}>
              {`${liste.length} campagne${liste.length > 1 ? "s" : ""}`}
            </T>
            {filtresActifs ? (
              <Pressable onPress={resetFiltres} style={styles.resetBtnSmall}>
                <Text style={styles.resetBtnTextSmall}>
                  Effacer les filtres
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Ligne 2 : tri à gauche, recherche à droite */}
          <View style={styles.toolbarRow}>
            <View style={styles.sortRow}>
              {TRIS.map((t) => {
                const active = tri === t.key;
                return (
                  <Pressable
                    key={t.key}
                    onPress={() => setTri(t.key)}
                    style={[styles.sortChip, active && styles.sortChipActive]}
                  >
                    <Ionicons
                      name={t.icon}
                      size={12}
                      color={active ? "#FFFFFF" : colors.inkSoft}
                    />
                    <Text
                      style={[
                        styles.sortChipText,
                        active && styles.sortChipTextActive,
                      ]}
                    >
                      {t.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.searchZone}>
              <View style={styles.searchWrap}>
                <Ionicons
                  name="search-outline"
                  size={16}
                  color={colors.muted}
                />
                <TextInput
                  value={queryInput}
                  onChangeText={setQueryInput}
                  onSubmitEditing={submitSearch}
                  placeholder="Rechercher une campagne…"
                  placeholderTextColor={colors.muted}
                  style={styles.searchInput}
                  returnKeyType="search"
                />
                {queryInput ? (
                  <Pressable onPress={clearSearch} hitSlop={6}>
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={colors.muted}
                    />
                  </Pressable>
                ) : null}
              </View>

              <Pressable
                onPress={submitSearch}
                style={({ pressed }) => [
                  styles.searchBtn,
                  pressed && { opacity: 0.9 },
                ]}
              >
                <Ionicons name="search" size={15} color="#FFFFFF" />
                <Text style={styles.searchBtnText}>Rechercher</Text>
              </Pressable>
            </View>
          </View>

          {/* Grille */}
          {liste.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons
                name="calendar-outline"
                size={32}
                color={colors.muted}
              />
              <T style={styles.emptyTitle}>Aucune campagne</T>
              <T style={styles.emptyText}>
                Essaie une autre période, une autre sous-direction ou un autre
                tri.
              </T>
            </View>
          ) : (
            <View style={[styles.grid, isWide && styles.gridWide]}>
              {liste.map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                  isWide={isWide}
                  onToggle={() => toggleInscription(e.id)}
                />
              ))}
            </View>
          )}

          <T style={styles.note}>
            Les campagnes de santé sont publiées par la Direction de la
            Promotion de la Santé (DPS) du MINSANTE.
          </T>
        </ScrollView>
      </View>
    </Master>
  );
}

/* ------------------------------------------------------------------ */
/*  Filtres — sidebar (desktop)                                        */
/* ------------------------------------------------------------------ */

function FiltersSidebar({
  sousDirection,
  setSousDirection,
  villesDisponibles,
  villesSelectionnees,
  toggleVille,
  periode,
  setPeriode,
  filtresActifs,
  resetFiltres,
}: {
  sousDirection: SousDirectionDPS | "tous";
  setSousDirection: (c: SousDirectionDPS | "tous") => void;
  villesDisponibles: string[];
  villesSelectionnees: string[];
  toggleVille: (v: string) => void;
  periode: Periode;
  setPeriode: (p: Periode) => void;
  filtresActifs: boolean;
  resetFiltres: () => void;
}) {
  return (
    <View style={styles.sidebar}>
      <View style={styles.sidebarHeader}>
        <Text style={styles.sidebarTitle}>Filtres</Text>
        {filtresActifs ? (
          <Pressable onPress={resetFiltres} style={styles.resetBtn} hitSlop={6}>
            <Text style={styles.resetBtnText}>✕ Effacer</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.filterSectionTitle}>Sous-direction DPS</Text>
      <View style={styles.filterList}>
        {(Object.keys(SOUS_DIRECTION_LABEL) as SousDirectionDPS[]).map((c) => {
          const active = sousDirection === c;
          return (
            <Pressable
              key={c}
              onPress={() => setSousDirection(active ? "tous" : c)}
              style={styles.checkRow}
            >
              <View style={[styles.checkbox, active && styles.checkboxActive]}>
                {active ? (
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                ) : null}
              </View>
              <Ionicons
                name={SOUS_DIRECTION_ICON[c]}
                size={16}
                color={SOUS_DIRECTION_COLOR[c]}
                style={{ marginRight: 2 }}
              />
              <Text style={styles.checkLabel}>{SOUS_DIRECTION_LABEL[c]}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.filterSectionTitle}>Localisation</Text>
      <View style={styles.filterList}>
        {villesDisponibles.map((v) => {
          const active = villesSelectionnees.includes(v);
          return (
            <Pressable
              key={v}
              onPress={() => toggleVille(v)}
              style={styles.checkRow}
            >
              <View style={[styles.checkbox, active && styles.checkboxActive]}>
                {active ? (
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                ) : null}
              </View>
              <Text style={styles.checkLabel}>{v}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.filterSectionTitle}>Période</Text>
      <View style={styles.filterList}>
        {PERIODES.map((p) => {
          const active = periode === p.key;
          return (
            <Pressable
              key={p.key}
              onPress={() => setPeriode(active ? "tous" : p.key)}
              style={styles.checkRow}
            >
              <View style={[styles.checkbox, active && styles.checkboxActive]}>
                {active ? (
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                ) : null}
              </View>
              <Text style={styles.checkLabel}>{p.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Filtres — compact (mobile)                                         */
/* ------------------------------------------------------------------ */

function FiltersCompact({
  sousDirection,
  setSousDirection,
  villesDisponibles,
  villesSelectionnees,
  toggleVille,
  periode,
  setPeriode,
  filtresActifs,
  resetFiltres,
}: {
  sousDirection: SousDirectionDPS | "tous";
  setSousDirection: (c: SousDirectionDPS | "tous") => void;
  villesDisponibles: string[];
  villesSelectionnees: string[];
  toggleVille: (v: string) => void;
  periode: Periode;
  setPeriode: (p: Periode) => void;
  filtresActifs: boolean;
  resetFiltres: () => void;
}) {
  return (
    <View style={styles.compactFilters}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chips}>
          {filtresActifs ? (
            <Pressable onPress={resetFiltres} style={styles.resetChip}>
              <Text style={styles.resetChipText}>✕ Effacer</Text>
            </Pressable>
          ) : null}
          {PERIODES.map((p) => {
            const active = periode === p.key;
            return (
              <Pressable
                key={p.key}
                onPress={() => setPeriode(p.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <T style={[styles.chipText, active && styles.chipTextActive]}>
                  {p.label}
                </T>
              </Pressable>
            );
          })}
          {(Object.keys(SOUS_DIRECTION_LABEL) as SousDirectionDPS[]).map(
            (c) => {
              const active = sousDirection === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setSousDirection(active ? "tous" : c)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <T style={[styles.chipText, active && styles.chipTextActive]}>
                    {SOUS_DIRECTION_LABEL[c]}
                  </T>
                </Pressable>
              );
            },
          )}
          {villesDisponibles.map((v) => {
            const active = villesSelectionnees.includes(v);
            return (
              <Pressable
                key={v}
                onPress={() => toggleVille(v)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <T style={[styles.chipText, active && styles.chipTextActive]}>
                  {v}
                </T>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carrousel « À la une »                                             */
/* ------------------------------------------------------------------ */

function EventCarousel({
  events,
  onToggle,
  isWide,
}: {
  events: Campagne[];
  onToggle: (id: string) => void;
  isWide: boolean;
}) {
  const [w, setW] = useState(0);
  const [index, setIndex] = useState(0);
  const ref = useRef<ScrollView>(null);
  const indexRef = useRef(0);
  const interagi = useRef(false);

  const aller = (i: number) => {
    const n = Math.max(0, Math.min(events.length - 1, i));
    ref.current?.scrollTo({ x: n * w, animated: true });
    indexRef.current = n;
    setIndex(n);
  };

  useEffect(() => {
    if (events.length < 2 || !w) return;
    const id = setInterval(() => {
      if (interagi.current) return;
      aller((indexRef.current + 1) % events.length);
    }, 6000);
    return () => clearInterval(id);
  }, [events.length, w]);

  const coverH = isWide ? 340 : 260;

  return (
    <View>
      <View
        style={styles.carouselWrap}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
      >
        {w > 0 ? (
          <ScrollView
            ref={ref}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScrollBeginDrag={() => {
              interagi.current = true;
            }}
            onScroll={(e) => {
              const i = Math.round(e.nativeEvent.contentOffset.x / w);
              if (i !== indexRef.current) {
                indexRef.current = i;
                setIndex(i);
              }
            }}
          >
            {events.map((e) => (
              <View key={e.id} style={{ width: w }}>
                <CarouselSlide
                  event={e}
                  coverH={coverH}
                  onToggle={() => onToggle(e.id)}
                />
              </View>
            ))}
          </ScrollView>
        ) : null}

        {events.length > 1 && w > 0 ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Campagne précédente"
              onPress={() => {
                interagi.current = true;
                aller(index === 0 ? events.length - 1 : index - 1);
              }}
              style={[styles.arrow, styles.arrowLeft, { top: coverH / 2 - 22 }]}
            >
              <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Campagne suivante"
              onPress={() => {
                interagi.current = true;
                aller((index + 1) % events.length);
              }}
              style={[
                styles.arrow,
                styles.arrowRight,
                { top: coverH / 2 - 22 },
              ]}
            >
              <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
            </Pressable>
          </>
        ) : null}
      </View>

      {events.length > 1 ? (
        <View style={styles.dots}>
          {events.map((e, i) => (
            <Pressable
              key={e.id}
              hitSlop={8}
              onPress={() => {
                interagi.current = true;
                aller(i);
              }}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function CarouselSlide({
  event,
  coverH,
  onToggle,
}: {
  event: Campagne;
  coverH: number;
  onToggle: () => void;
}) {
  const timer = timerInfo(event);
  const d = new Date(event.date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = d
    .toLocaleDateString("fr-FR", { month: "short" })
    .replace(".", "")
    .toUpperCase();

  return (
    <View style={[styles.slide, { height: coverH }]}>
      <Image
        source={{ uri: event.cover }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <View style={styles.slideShade} />

      <View style={styles.slideTop}>
        <View style={styles.featuredChip}>
          <Ionicons name="sparkles" size={12} color="#FFFFFF" />
          <Text style={styles.featuredChipText}>À la une</Text>
        </View>
        <View
          style={[
            styles.slideCat,
            { backgroundColor: SOUS_DIRECTION_COLOR[event.sousDirection] },
          ]}
        >
          <Text style={styles.slideCatText}>
            {SOUS_DIRECTION_LABEL[event.sousDirection]}
          </Text>
        </View>
        <View style={{ flex: 1 }} />
        <View style={styles.dateTile}>
          <Text style={styles.dateDay}>{day}</Text>
          <Text style={styles.dateMonth}>{month}</Text>
        </View>
      </View>

      <View style={styles.slidePanel}>
        <Text style={styles.slideTitle} numberOfLines={2}>
          {event.titre}
        </Text>
        <Text style={styles.slideDesc} numberOfLines={2}>
          {event.description}
        </Text>

        <View style={styles.slideMetaRow}>
          <Ionicons
            name="location-outline"
            size={12}
            color="rgba(255,255,255,0.85)"
          />
          <Text style={styles.slideMeta} numberOfLines={1}>
            {event.lieu} · {event.ville}
          </Text>
        </View>
        <View style={styles.slideMetaRow}>
          <Ionicons
            name="time-outline"
            size={12}
            color="rgba(255,255,255,0.85)"
          />
          <Text style={styles.slideMeta}>
            {event.heure} · {formatDateFR(event.date)}
          </Text>
        </View>

        <View style={styles.slideActions}>
          <View style={styles.slideTimer}>
            <Ionicons
              name={
                timer.state === "upcoming"
                  ? "time-outline"
                  : timer.state === "live"
                    ? "radio-button-on"
                    : "checkmark-done"
              }
              size={12}
              color="#FFFFFF"
            />
            <Text style={styles.slideTimerText}>{timer.label}</Text>
          </View>

          <Pressable
            onPress={onToggle}
            style={({ pressed }) => [
              styles.slideCta,
              event.inscrit && styles.slideCtaActive,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Ionicons
              name={event.inscrit ? "checkmark" : "calendar-outline"}
              size={14}
              color={event.inscrit ? colors.primary : "#FFFFFF"}
            />
            <Text
              style={[
                styles.slideCtaText,
                event.inscrit && styles.slideCtaTextActive,
              ]}
            >
              {event.inscrit ? "Inscrit" : "S’inscrire"}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte campagne (grille)                                            */
/* ------------------------------------------------------------------ */

function EventCard({
  event,
  isWide,
  onToggle,
}: {
  event: Campagne;
  isWide: boolean;
  onToggle: () => void;
}) {
  const timer = timerInfo(event);
  const d = new Date(event.date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = d
    .toLocaleDateString("fr-FR", { month: "short" })
    .replace(".", "")
    .toUpperCase();

  const ratio = event.capacite
    ? Math.min(event.participants / event.capacite, 1)
    : null;
  const complet = ratio !== null && ratio >= 1;
  const isPast = timer.state === "done";

  return (
    <View style={[styles.card, isWide && styles.cardWide]}>
      <View style={[styles.coverWrap, isWide && styles.coverWrapWide]}>
        <Image source={{ uri: event.cover }} style={styles.cover} />
        <View style={styles.coverShade} />

        <View style={styles.cornerTL}>
          <View
            style={[
              styles.badge,
              { backgroundColor: SOUS_DIRECTION_COLOR[event.sousDirection] },
            ]}
          >
            <T style={styles.badgeTextLight}>
              {SOUS_DIRECTION_LABEL[event.sousDirection]}
            </T>
          </View>
        </View>

        <View style={styles.cornerTR}>
          <View style={styles.dateTile}>
            <Text style={styles.dateDay}>{day}</Text>
            <Text style={styles.dateMonth}>{month}</Text>
          </View>
        </View>

        <View style={styles.cornerBL}>
          <View
            style={[
              styles.timerBadge,
              timer.state === "upcoming" && styles.timerUpcoming,
              timer.state === "live" && styles.timerLive,
              timer.state === "done" && styles.timerDone,
            ]}
          >
            <Ionicons
              name={
                timer.state === "upcoming"
                  ? "time-outline"
                  : timer.state === "live"
                    ? "radio-button-on"
                    : "checkmark-done"
              }
              size={12}
              color={
                timer.state === "upcoming"
                  ? colors.primary
                  : timer.state === "live"
                    ? colors.warning
                    : colors.inkSoft
              }
            />
            <Text
              style={[
                styles.timerBadgeText,
                timer.state === "upcoming" && { color: colors.primary },
                timer.state === "live" && { color: colors.warning },
                timer.state === "done" && { color: colors.inkSoft },
              ]}
            >
              {timer.label}
            </Text>
          </View>
        </View>

        <View style={styles.cornerBR}>
          <View style={styles.locBadge}>
            <Ionicons name="location" size={12} color="#FFFFFF" />
            <Text style={styles.locBadgeText} numberOfLines={1}>
              {event.ville}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.eventTitle} numberOfLines={2}>
          {event.titre}
        </Text>
        <Text
          style={[
            styles.eventCat,
            { color: SOUS_DIRECTION_COLOR[event.sousDirection] },
          ]}
          numberOfLines={1}
        >
          {SOUS_DIRECTION_LABEL[event.sousDirection]}
        </Text>
        <Text style={styles.eventDesc} numberOfLines={2}>
          {event.description}
        </Text>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={13} color={colors.muted} />
          <Text style={styles.metaText} numberOfLines={1}>
            {event.lieu} · {event.ville}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={13} color={colors.muted} />
          <Text style={styles.metaText}>
            {event.heure} · {formatDateFR(event.date)}
          </Text>
        </View>

        <View style={styles.promoteurRow}>
          <Image
            source={{ uri: event.promoteur.photo }}
            style={styles.promoteurAvatar}
          />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.promoteurNom} numberOfLines={1}>
              {event.promoteur.nom}
            </Text>
            <Text style={styles.promoteurPoste} numberOfLines={1}>
              {event.promoteur.poste}
            </Text>
          </View>
        </View>

        {event.partenaires.length > 0 ? (
          <View style={styles.partnersRow}>
            {event.partenaires.slice(0, 3).map((p) => (
              <View key={p} style={styles.partnerChip}>
                <Text style={styles.partnerChipText} numberOfLines={1}>
                  {p}
                </Text>
              </View>
            ))}
            {event.partenaires.length > 3 ? (
              <Text style={styles.morePartners}>
                +{event.partenaires.length - 3}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.fillBlock}>
          <View style={styles.fillHead}>
            <Text style={styles.fillText}>
              {event.capacite
                ? `${event.participants}/${event.capacite} inscrits`
                : `${event.participants} participants`}
            </Text>
            {complet ? <Text style={styles.fullTag}>Complet</Text> : null}
          </View>
          {ratio !== null ? (
            <View style={styles.fillTrack}>
              <View
                style={[
                  styles.fillBar,
                  { width: `${Math.round(ratio * 100)}%` },
                  complet && { backgroundColor: colors.warning },
                ]}
              />
            </View>
          ) : null}
        </View>

        {event.programme.length > 0 ? (
          <View style={styles.programBlock}>
            <Text style={styles.programTitle}>Programme</Text>
            {event.programme.slice(0, 4).map((p, i) => (
              <View key={`${p.heure}-${i}`} style={styles.programRow}>
                <Text style={styles.programHeure}>{p.heure}</Text>
                <Text style={styles.programTitre} numberOfLines={1}>
                  {p.titre}
                </Text>
              </View>
            ))}
            {event.programme.length > 4 ? (
              <Text style={styles.programMore}>
                +{event.programme.length - 4} autres étapes
              </Text>
            ) : null}
          </View>
        ) : null}

        {!isPast ? (
          <Pressable
            onPress={onToggle}
            disabled={complet && !event.inscrit}
            style={({ pressed }) => [
              styles.cta,
              event.inscrit && styles.ctaActive,
              complet && !event.inscrit && styles.ctaDisabled,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Ionicons
              name={event.inscrit ? "checkmark" : "calendar-outline"}
              size={16}
              color={event.inscrit ? colors.primary : "#FFFFFF"}
            />
            <Text
              style={[styles.ctaText, event.inscrit && styles.ctaTextActive]}
            >
              {event.inscrit ? "Inscrit" : complet ? "Complet" : "S’inscrire"}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.ctaDisabledRow}>
            <Ionicons name="checkmark-done" size={14} color={colors.muted} />
            <Text style={styles.ctaDisabledText}>Campagne terminée</Text>
          </View>
        )}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  /* Layout page */
  pageRoot: {
    flexDirection: "row",
    flex: 1,
    width: "100%",
    maxWidth: 1300,
    alignSelf: "center",
    gap: space.lg,
    paddingTop: space.sm,
  },
  sidebarFixed: {
    width: 260,
    position: "sticky",
    top: 0,
    alignSelf: "flex-start",
    maxHeight: "100%",
  },
  mainScroll: { flex: 1 },
  mainScrollContent: { gap: space.lg, paddingBottom: space.xl },

  /* Hero */
  hero: { gap: 4 },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: space.sm,
  },
  eyebrowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  eyebrow: {
    ...font.small,
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    letterSpacing: 1.6,
    color: colors.primary,
  },
  heroTitle: { ...font.h1, color: colors.ink },
  heroLede: {
    ...font.body,
    color: colors.inkSoft,
    marginTop: space.sm,
    lineHeight: 24,
  },

  /* Sidebar */
  sidebar: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.md,
    ...shadow.soft,
  },
  sidebarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sidebarTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 16,
    color: colors.ink,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  resetBtnText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: colors.primary,
  },
  filterSectionTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.muted,
    textTransform: "uppercase",
    marginTop: space.sm,
  },
  filterList: { gap: 4 },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkLabel: {
    flex: 1,
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 13,
    color: colors.inkSoft,
  },

  /* Compact filters (mobile) */
  compactFilters: { gap: space.xs },
  chips: { flexDirection: "row", gap: space.xs, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 12,
    color: colors.inkSoft,
  },
  chipTextActive: { color: "#FFFFFF" },
  resetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  resetChipText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.primary,
  },

  /* Carrousel */
  carouselWrap: {
    position: "relative",
    borderRadius: radius.xl,
    overflow: "hidden",
    backgroundColor: colors.sandDeep,
    ...shadow.card,
  },
  slide: {
    width: "100%",
    position: "relative",
  },
  slideShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 12, 16, 0.3)",
  },
  slideTop: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  featuredChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  featuredChipText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
  slideCat: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  slideCatText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
  slidePanel: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: space.lg,
    paddingTop: space.xl,
    backgroundColor: "rgba(8, 18, 22, 0.72)",
    gap: 6,
  },
  slideTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 22,
    lineHeight: 28,
    color: "#FFFFFF",
  },
  slideDesc: {
    ...font.small,
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255,255,255,0.85)",
  },
  slideMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  slideMeta: {
    ...font.small,
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    flexShrink: 1,
  },
  slideActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: space.sm,
    gap: space.sm,
  },
  slideTimer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  slideTimerText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
  },
  slideCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  slideCtaActive: { backgroundColor: "#FFFFFF" },
  slideCtaText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: "#FFFFFF",
  },
  slideCtaTextActive: { color: colors.primary },

  arrow: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(5, 12, 16, 0.55)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.25)",
  },
  arrowLeft: { left: space.lg },
  arrowRight: { right: space.lg },
  dots: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: space.sm,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotActive: { width: 28, backgroundColor: colors.primary },

  /* Ligne 1 : compteur */
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.sm,
  },
  resultsCount: { ...font.small, fontSize: 13, color: colors.muted },
  resetBtnSmall: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  resetBtnTextSmall: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: colors.primary,
  },

  /* Ligne 2 : tri à gauche, recherche à droite */
  toolbarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
    flexWrap: "wrap",
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    flexWrap: "wrap",
  },
  sortChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  sortChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortChipText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 12,
    color: colors.inkSoft,
  },
  sortChipTextActive: { color: "#FFFFFF" },

  searchZone: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    flexShrink: 0,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space.md,
    height: 44,
    width: 260,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 8,
  },
  searchBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: colors.primary,
    ...shadow.soft,
  },
  searchBtnText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: "#FFFFFF",
  },

  /* Grille */
  grid: { gap: space.md },
  gridWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: space.md,
  },

  /* Carte */
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    overflow: "hidden",
    ...shadow.soft,
  },
  cardWide: { width: "48.5%" },

  coverWrap: { position: "relative", width: "100%", height: 160 },
  coverWrapWide: { height: 180 },
  cover: { width: "100%", height: "100%" },
  coverShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 12, 16, 0.22)",
  },

  cornerTL: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    gap: 6,
  },
  cornerTR: { position: "absolute", top: 10, right: 10 },
  cornerBL: { position: "absolute", bottom: 10, left: 10 },
  cornerBR: { position: "absolute", bottom: 10, right: 10 },

  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.sandDeep,
  },
  badgeTextLight: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 10,
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },

  dateTile: {
    width: 48,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  dateDay: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 18,
    color: colors.ink,
    lineHeight: 22,
  },
  dateMonth: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 0.6,
  },

  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  timerUpcoming: { backgroundColor: "rgba(255,255,255,0.95)" },
  timerLive: { backgroundColor: colors.warningSoft },
  timerDone: { backgroundColor: "rgba(255,255,255,0.9)" },
  timerBadgeText: { fontFamily: "Comfortaa_700Bold", fontSize: 11 },

  locBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(5, 12, 16, 0.55)",
    maxWidth: 200,
  },
  locBadgeText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
    flexShrink: 1,
  },

  cardBody: { padding: space.md, gap: 10 },
  eventTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 16,
    color: colors.ink,
    lineHeight: 22,
  },
  eventCat: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    marginTop: -4,
  },
  eventDesc: {
    ...font.small,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 19,
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    flexShrink: 1,
  },

  promoteurRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
  },
  promoteurAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.sandDeep,
  },
  promoteurNom: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.ink,
  },
  promoteurPoste: {
    ...font.small,
    fontSize: 11,
    color: colors.inkSoft,
    marginTop: 1,
  },

  partnersRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  partnerChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.sand,
  },
  partnerChipText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 10,
    color: colors.inkSoft,
  },
  morePartners: {
    ...font.small,
    fontSize: 10,
    color: colors.muted,
    alignSelf: "center",
  },

  fillBlock: { gap: 6 },
  fillHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fillText: { ...font.small, fontSize: 12, color: colors.inkSoft },
  fullTag: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 10,
    color: colors.warning,
  },
  fillTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.sandDeep,
    overflow: "hidden",
  },
  fillBar: { height: "100%", borderRadius: 3, backgroundColor: colors.primary },

  programBlock: { gap: 4 },
  programTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.muted,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  programRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingVertical: 4,
    paddingHorizontal: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.sand,
  },
  programHeure: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: colors.primary,
    width: 50,
  },
  programTitre: { flex: 1, ...font.small, fontSize: 12, color: colors.inkSoft },
  programMore: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },

  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    marginTop: space.xs,
  },
  ctaActive: { backgroundColor: colors.primarySoft },
  ctaDisabled: { backgroundColor: colors.sandDeep },
  ctaText: { fontFamily: "Comfortaa_700Bold", fontSize: 13, color: "#FFFFFF" },
  ctaTextActive: { color: colors.primary },

  ctaDisabledRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
    marginTop: space.xs,
  },
  ctaDisabledText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.muted,
  },

  /* État vide */
  empty: {
    alignItems: "center",
    gap: space.sm,
    paddingVertical: space.xxxl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  emptyTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 15,
    color: colors.ink,
  },
  emptyText: {
    ...font.small,
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
  },

  note: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    marginTop: space.xl,
    marginBottom: space.xl,
    lineHeight: 17,
  },
});
