import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { T } from '@/components/ui/T';
import { colors, font, radius, shadow, space } from '@/theme';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type StatutEvenement = 'planifie' | 'publie' | 'termine';
type CategorieEvenement = 'depistage' | 'vaccination' | 'atelier' | 'campagne';

type EtapeProgramme = {
  heure: string;
  titre: string;
};

type Promoteur = {
  nom: string;
  poste: string;
  photo: string;
};

type Evenement = {
  id: string;
  titre: string;
  description: string;
  cover: string;
  lieu: string;
  ville: string;
  date: string;
  heure: string;
  dureeMinutes: number;
  participants: number;
  capacite?: number;
  statut: StatutEvenement;
  categorie: CategorieEvenement;
  programme: EtapeProgramme[];
  promoteur: Promoteur;
  partenaires: string[];
};

/* ------------------------------------------------------------------ */
/*  Données de démo                                                    */
/* ------------------------------------------------------------------ */

const DEMO: Evenement[] = [
  {
    id: 'e1',
    titre: 'Campagne de vaccination rougeole',
    description:
      'Vaccination gratuite pour les enfants de 9 mois à 5 ans dans 12 centres de Yaoundé.',
    cover:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70',
    lieu: '12 centres de santé',
    ville: 'Yaoundé',
    date: '2026-12-10',
    heure: '08:00',
    dureeMinutes: 540,
    participants: 4200,
    statut: 'termine',
    categorie: 'vaccination',
    promoteur: {
      nom: 'Dr Amina Ngo Bell',
      poste: 'Directrice de la Promotion de la Santé',
      photo:
        'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=70',
    },
    partenaires: ['OMS', 'UNICEF', 'Croix-Rouge camerounaise'],
    programme: [
      { heure: '08:00', titre: 'Accueil et enregistrement' },
      { heure: '08:30', titre: 'Vaccination des enfants' },
      { heure: '12:00', titre: 'Pause déjeuner' },
      { heure: '13:00', titre: 'Reprise des vaccinations' },
      { heure: '16:30', titre: 'Clôture et bilan' },
    ],
  },
  {
    id: 'e2',
    titre: 'Journée dépistage diabète & HTA',
    description:
      'Dépistage gratuit du diabète et de l’hypertension à l’hôpital Laquintinie.',
    cover:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70',
    lieu: 'Hôpital Laquintinie',
    ville: 'Douala',
    date: '2026-12-06',
    heure: '08:30',
    dureeMinutes: 450,
    participants: 860,
    capacite: 1000,
    statut: 'termine',
    categorie: 'depistage',
    promoteur: {
      nom: 'Dr Paul Essomba',
      poste: 'Cardiologue, CHU de Yaoundé',
      photo:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=70',
    },
    partenaires: ['Hôpital Laquintinie', 'Association des diabétiques du Cameroun'],
    programme: [
      { heure: '08:30', titre: 'Accueil' },
      { heure: '09:00', titre: 'Mesure glycémie et tension' },
      { heure: '11:00', titre: 'Consultation avec un médecin' },
      { heure: '14:00', titre: 'Atelier alimentation' },
    ],
  },
  {
    id: 'e3',
    titre: 'Atelier prévention paludisme',
    description:
      'Sensibilisation des élèves des écoles primaires aux gestes de prévention.',
    cover:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=70',
    lieu: 'Écoles primaires',
    ville: 'Garoua',
    date: '2026-12-02',
    heure: '09:00',
    dureeMinutes: 180,
    participants: 1340,
    statut: 'termine',
    categorie: 'atelier',
    promoteur: {
      nom: 'Carnel Tchoumi',
      poste: 'Chargé de prévention, DPS Minsanté',
      photo:
        'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=70',
    },
    partenaires: ['Ministère de l’Éducation', 'UNICEF'],
    programme: [
      { heure: '09:00', titre: 'Présentation du paludisme' },
      { heure: '10:00', titre: 'Atelier moustiquaire' },
      { heure: '11:00', titre: 'Jeux éducatifs' },
    ],
  },
  {
    id: 'e4',
    titre: 'Journée portes ouvertes maternité',
    description:
      'Échographies, conseils nutrition, préparation à l’accouchement. Entrée gratuite.',
    cover:
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70',
    lieu: 'CHU de Yaoundé',
    ville: 'Yaoundé',
    date: '2027-01-15',
    heure: '09:00',
    dureeMinutes: 480,
    participants: 87,
    capacite: 120,
    statut: 'publie',
    categorie: 'campagne',
    promoteur: {
      nom: 'Dr Estelle Mballa',
      poste: 'Gynécologue-obstétricienne',
      photo:
        'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=200&q=70',
    },
    partenaires: ['CHU de Yaoundé', 'Association des sages-femmes'],
    programme: [
      { heure: '09:00', titre: 'Café d’accueil' },
      { heure: '09:30', titre: 'Échographies gratuites' },
      { heure: '11:00', titre: 'Atelier nutrition' },
      { heure: '14:00', titre: 'Préparation à l’accouchement' },
      { heure: '16:30', titre: 'Questions-réponses' },
    ],
  },
  {
    id: 'e5',
    titre: 'Atelier nutrition & diabète',
    description:
      'Atelier pratique pour composer des repas équilibrés à petit budget.',
    cover:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=70',
    lieu: 'Centre Bonanjo',
    ville: 'Douala',
    date: '2027-01-22',
    heure: '14:00',
    dureeMinutes: 150,
    participants: 34,
    capacite: 50,
    statut: 'publie',
    categorie: 'atelier',
    promoteur: {
      nom: 'Nadège Fotso',
      poste: 'Nutritionniste',
      photo:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=70',
    },
    partenaires: ['Association des nutritionnistes du Cameroun'],
    programme: [
      { heure: '14:00', titre: 'Accueil' },
      { heure: '14:15', titre: 'Présentation des aliments locaux' },
      { heure: '15:00', titre: 'Atelier cuisine' },
      { heure: '16:00', titre: 'Dégustation et échanges' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const CATEGORIE_LABEL: Record<CategorieEvenement, string> = {
  depistage: 'Dépistage',
  vaccination: 'Vaccination',
  atelier: 'Atelier',
  campagne: 'Campagne',
};

const STATUT_LABEL: Record<StatutEvenement, string> = {
  planifie: 'Planifié',
  publie: 'Publié',
  termine: 'Terminé',
};

const FILTRES: { key: StatutEvenement | 'tous'; label: string }[] = [
  { key: 'publie', label: 'Publiés' },
  { key: 'planifie', label: 'Planifiés' },
  { key: 'termine', label: 'Terminés' },
  { key: 'tous', label: 'Tous' },
];

function formatDateFR(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function timerLabel(e: Evenement): { label: string; state: 'upcoming' | 'live' | 'done' } {
  const start = new Date(`${e.date}T${e.heure}:00`).getTime();
  const end = start + e.dureeMinutes * 60 * 1000;
  const now = Date.now();

  if (now < start) {
    const diff = start - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (days > 0) return { label: `Dans ${days} j`, state: 'upcoming' };
    if (hours > 0) return { label: `Dans ${hours} h`, state: 'upcoming' };
    return { label: `Dans ${mins} min`, state: 'upcoming' };
  }
  if (now < end) {
    const diff = end - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) return { label: `En cours · ${hours} h`, state: 'live' };
    return { label: `En cours · ${mins} min`, state: 'live' };
  }
  const diff = now - end;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days > 0) return { label: `Terminé · ${days} j`, state: 'done' };
  return { label: 'Terminé', state: 'done' };
}

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function AdminEvents() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [events, setEvents] = useState<Evenement[]>(DEMO);
  const [filtre, setFiltre] = useState<StatutEvenement | 'tous'>('publie');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Evenement | null>(null);

  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const counts = {
    tous: events.length,
    publie: events.filter((e) => e.statut === 'publie').length,
    planifie: events.filter((e) => e.statut === 'planifie').length,
    termine: events.filter((e) => e.statut === 'termine').length,
  };

  const liste = filtre === 'tous' ? events : events.filter((e) => e.statut === filtre);

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (e: Evenement) => {
    setEditing(e);
    setModalOpen(true);
  };

  const save = (data: Omit<Evenement, 'id' | 'participants'>) => {
    if (editing) {
      setEvents((prev) =>
        prev.map((e) => (e.id === editing.id ? { ...e, ...data } : e)),
      );
    } else {
      const newEv: Evenement = {
        ...data,
        id: `ev-${Date.now()}`,
        participants: 0,
      };
      setEvents((prev) => [newEv, ...prev]);
    }
    setModalOpen(false);
  };

  const toggleStatut = (id: string) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              statut:
                e.statut === 'publie'
                  ? 'planifie'
                  : e.statut === 'planifie'
                    ? 'publie'
                    : 'publie',
            }
          : e,
      ),
    );
  };

  const supprimer = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <T style={styles.title}>Événements</T>
          <T style={styles.lede}>
            {`${events.length} événements · ${counts.publie} publiés`}
          </T>
        </View>
        <Pressable
          onPress={openNew}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={styles.ctaText}>Nouvel événement</Text>
        </Pressable>
      </View>

      {/* Filtres */}
      <View style={styles.tabs}>
        {FILTRES.map((f) => {
          const active = filtre === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFiltre(f.key)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <T style={[styles.tabText, active && styles.tabTextActive]}>{f.label}</T>
              <View style={[styles.tabCount, active && styles.tabCountActive]}>
                <Text style={[styles.tabCountText, active && styles.tabCountTextActive]}>
                  {counts[f.key as keyof typeof counts]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Grille */}
      {liste.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={32} color={colors.muted} />
          <T style={styles.emptyTitle}>Aucun événement</T>
          <T style={styles.emptyText}>
            {filtre !== 'tous'
              ? 'Essaie un autre filtre.'
              : 'Commence par créer un nouvel événement.'}
          </T>
        </View>
      ) : (
        <View style={[styles.grid, isWide && styles.gridWide]}>
          {liste.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              isWide={isWide}
              onEdit={() => openEdit(e)}
              onToggle={() => toggleStatut(e.id)}
              onDelete={() => supprimer(e.id)}
            />
          ))}
        </View>
      )}

      <EventEditModal
        visible={modalOpen}
        event={editing}
        onClose={() => setModalOpen(false)}
        onSave={save}
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte événement                                                    */
/* ------------------------------------------------------------------ */

function EventCard({
  event,
  isWide,
  onEdit,
  onToggle,
  onDelete,
}: {
  event: Evenement;
  isWide: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const timer = timerLabel(event);
  const d = new Date(event.date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = d
    .toLocaleDateString('fr-FR', { month: 'short' })
    .replace('.', '')
    .toUpperCase();

  const ratio = event.capacite ? Math.min(event.participants / event.capacite, 1) : null;
  const complet = ratio !== null && ratio >= 1;

  const timerColor =
    timer.state === 'upcoming'
      ? colors.primary
      : timer.state === 'live'
        ? colors.warning
        : colors.muted;

  return (
    <View style={[styles.card, isWide && styles.cardWide]}>
      {/* Image */}
      <View style={[styles.coverWrap, isWide && styles.coverWrapWide]}>
        <Image source={{ uri: event.cover }} style={styles.cover} />
        <View style={styles.coverShade} />

        <View style={styles.cornerTL}>
          <View
            style={[
              styles.badge,
              event.statut === 'publie' && styles.badgePublie,
              event.statut === 'planifie' && styles.badgePlanifie,
              event.statut === 'termine' && styles.badgeTermine,
            ]}
          >
            <T
              style={[
                styles.badgeText,
                event.statut === 'publie' && styles.badgeTextPublie,
                event.statut === 'planifie' && styles.badgeTextPlanifie,
                event.statut === 'termine' && styles.badgeTextTermine,
              ]}
            >
              {STATUT_LABEL[event.statut]}
            </T>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <T style={styles.badgeTextLight}>{CATEGORIE_LABEL[event.categorie]}</T>
          </View>
        </View>

        <View style={styles.cornerTR}>
          <View style={styles.dateTile}>
            <Text style={styles.dateDay}>{day}</Text>
            <Text style={styles.dateMonth}>{month}</Text>
          </View>
        </View>

        <View style={styles.cornerBL}>
          <View style={styles.locBadge}>
            <Ionicons name="location" size={12} color="#FFFFFF" />
            <Text style={styles.locBadgeText} numberOfLines={1}>
              {event.ville}
            </Text>
          </View>
        </View>
      </View>

      {/* Corps */}
      <View style={styles.cardBody}>
        <Text style={styles.eventTitle} numberOfLines={2}>
          {event.titre}
        </Text>
        <Text style={styles.eventDesc} numberOfLines={2}>
          {event.description}
        </Text>

        {/* Infos clés */}
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <View style={styles.metaIcon}>
              <Ionicons name="location-outline" size={14} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaLabel}>Lieu</Text>
              <Text style={styles.metaValue} numberOfLines={1}>
                {event.lieu}
              </Text>
            </View>
          </View>

          <View style={styles.metaItem}>
            <View style={styles.metaIcon}>
              <Ionicons name="time-outline" size={14} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaLabel}>Horaire</Text>
              <Text style={styles.metaValue} numberOfLines={1}>
                {event.heure} · {formatDateFR(event.date)}
              </Text>
            </View>
          </View>
        </View>

        {/* Inscrits */}
        <View style={styles.fillBlock}>
          <View style={styles.fillHead}>
            <View style={styles.fillLeft}>
              <Ionicons name="people-outline" size={13} color={colors.muted} />
              <Text style={styles.fillText}>
                {event.capacite
                  ? `${event.participants}/${event.capacite} inscrits`
                  : `${event.participants} participants`}
              </Text>
            </View>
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

        {/* Promoteur */}
        <View style={styles.promoteurRow}>
          <Image source={{ uri: event.promoteur.photo }} style={styles.promoteurAvatar} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.promoteurNom} numberOfLines={1}>
              {event.promoteur.nom}
            </Text>
            <Text style={styles.promoteurPoste} numberOfLines={1}>
              {event.promoteur.poste}
            </Text>
          </View>
        </View>

        {/* Partenaires */}
        {event.partenaires.length > 0 ? (
          <View style={styles.partnerChips}>
            {event.partenaires.slice(0, 3).map((p) => (
              <View key={p} style={styles.partnerChip}>
                <Text style={styles.partnerChipText} numberOfLines={1}>
                  {p}
                </Text>
              </View>
            ))}
            {event.partenaires.length > 3 ? (
              <Text style={styles.morePartners}>+{event.partenaires.length - 3}</Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Pied */}
      <View style={styles.cardFooter}>
        <View style={styles.footerLeft}>
          <Ionicons
            name={
              timer.state === 'upcoming'
                ? 'time-outline'
                : timer.state === 'live'
                  ? 'radio-button-on'
                  : 'checkmark-done'
            }
            size={13}
            color={timerColor}
          />
          <Text style={[styles.footerTimer, { color: timerColor }]} numberOfLines={1}>
            {timer.label}
          </Text>
          {event.programme.length > 0 ? (
            <Text style={styles.footerProgram} numberOfLines={1}>
              {`· ${event.programme.length} étapes`}
            </Text>
          ) : null}
        </View>

        <View style={styles.cardActions}>
          <Pressable onPress={onToggle} style={styles.iconBtn} hitSlop={4}>
            <Ionicons
              name={event.statut === 'publie' ? 'eye' : 'eye-off-outline'}
              size={16}
              color={event.statut === 'publie' ? colors.primary : colors.muted}
            />
          </Pressable>
          <Pressable onPress={onEdit} style={styles.iconBtn} hitSlop={4}>
            <Ionicons name="create-outline" size={16} color={colors.inkSoft} />
          </Pressable>
          <Pressable onPress={onDelete} style={styles.iconBtn} hitSlop={4}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Modale édition / création                                          */
/* ------------------------------------------------------------------ */

function EventEditModal({
  visible,
  event,
  onClose,
  onSave,
}: {
  visible: boolean;
  event: Evenement | null;
  onClose: () => void;
  onSave: (data: Omit<Evenement, 'id' | 'participants'>) => void;
}) {
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [cover, setCover] = useState('');
  const [lieu, setLieu] = useState('');
  const [ville, setVille] = useState('');
  const [date, setDate] = useState('');
  const [heure, setHeure] = useState('');
  const [dureeMinutes, setDureeMinutes] = useState('120');
  const [capacite, setCapacite] = useState('');
  const [categorie, setCategorie] = useState<CategorieEvenement>('depistage');
  const [statut, setStatut] = useState<StatutEvenement>('planifie');
  const [promoteurNom, setPromoteurNom] = useState('');
  const [promoteurPoste, setPromoteurPoste] = useState('');
  const [promoteurPhoto, setPromoteurPhoto] = useState('');
  const [partenairesText, setPartenairesText] = useState('');
  const [programme, setProgramme] = useState<EtapeProgramme[]>([]);
  const [newEtapeHeure, setNewEtapeHeure] = useState('');
  const [newEtapeTitre, setNewEtapeTitre] = useState('');

  const [lastVisible, setLastVisible] = useState(false);
  if (visible !== lastVisible) {
    setLastVisible(visible);
    if (visible) {
      if (event) {
        setTitre(event.titre);
        setDescription(event.description);
        setCover(event.cover);
        setLieu(event.lieu);
        setVille(event.ville);
        setDate(event.date);
        setHeure(event.heure);
        setDureeMinutes(String(event.dureeMinutes));
        setCapacite(event.capacite ? String(event.capacite) : '');
        setCategorie(event.categorie);
        setStatut(event.statut);
        setPromoteurNom(event.promoteur.nom);
        setPromoteurPoste(event.promoteur.poste);
        setPromoteurPhoto(event.promoteur.photo);
        setPartenairesText(event.partenaires.join(', '));
        setProgramme(event.programme);
      } else {
        setTitre('');
        setDescription('');
        setCover('');
        setLieu('');
        setVille('');
        setDate('');
        setHeure('');
        setDureeMinutes('120');
        setCapacite('');
        setCategorie('depistage');
        setStatut('planifie');
        setPromoteurNom('');
        setPromoteurPoste('');
        setPromoteurPhoto('');
        setPartenairesText('');
        setProgramme([]);
      }
      setNewEtapeHeure('');
      setNewEtapeTitre('');
    }
  }

  const pickCover = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
      base64: true,
    });

    if (result.canceled || !result.assets.length) return;
    const asset = result.assets[0];
    if (asset.base64) {
      const mime = asset.mimeType ?? 'image/jpeg';
      setCover(`data:${mime};base64,${asset.base64}`);
    } else {
      setCover(asset.uri);
    }
  };

  const pickPromoteurPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (result.canceled || !result.assets.length) return;
    const asset = result.assets[0];
    if (asset.base64) {
      const mime = asset.mimeType ?? 'image/jpeg';
      setPromoteurPhoto(`data:${mime};base64,${asset.base64}`);
    } else {
      setPromoteurPhoto(asset.uri);
    }
  };

  const addEtape = () => {
    if (!newEtapeHeure.trim() || !newEtapeTitre.trim()) return;
    setProgramme((prev) => [
      ...prev,
      { heure: newEtapeHeure.trim(), titre: newEtapeTitre.trim() },
    ]);
    setNewEtapeHeure('');
    setNewEtapeTitre('');
  };

  const removeEtape = (i: number) =>
    setProgramme((prev) => prev.filter((_, idx) => idx !== i));

  const valid =
    titre.trim().length >= 3 &&
    description.trim().length >= 10 &&
    cover.trim().length >= 10 &&
    lieu.trim().length >= 2 &&
    ville.trim().length >= 2 &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    /^\d{2}:\d{2}$/.test(heure) &&
    parseInt(dureeMinutes, 10) > 0 &&
    promoteurNom.trim().length >= 2 &&
    promoteurPoste.trim().length >= 2;

  const submit = () => {
    if (!valid) return;
    const partenaires = partenairesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      titre: titre.trim(),
      description: description.trim(),
      cover: cover.trim(),
      lieu: lieu.trim(),
      ville: ville.trim(),
      date: date.trim(),
      heure: heure.trim(),
      dureeMinutes: parseInt(dureeMinutes, 10),
      capacite: capacite.trim() ? parseInt(capacite.trim(), 10) : undefined,
      statut,
      categorie,
      promoteur: {
        nom: promoteurNom.trim(),
        poste: promoteurPoste.trim(),
        photo: promoteurPhoto.trim(),
      },
      partenaires,
      programme,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>
                {event ? 'Modifier l’événement' : 'Nouvel événement'}
              </Text>
              <Pressable onPress={onClose} style={styles.modalClose} hitSlop={8}>
                <Ionicons name="close" size={18} color={colors.inkSoft} />
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Titre</Text>
            <TextInput
              value={titre}
              onChangeText={setTitre}
              placeholder="Ex. Journée de dépistage"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Décris l’événement en quelques phrases…"
              placeholderTextColor={colors.muted}
              multiline
              style={styles.textarea}
            />

            {/* Image de couverture */}
            <Text style={styles.fieldLabel}>Image de couverture</Text>
            <View style={styles.coverPickerRow}>
              <Pressable
                onPress={pickCover}
                style={({ pressed }) => [
                  styles.coverPickerBtn,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Ionicons name="image-outline" size={18} color={colors.primary} />
                <Text style={styles.coverPickerBtnText}>
                  {cover ? 'Changer l’image' : 'Choisir une image'}
                </Text>
              </Pressable>
              {cover ? (
                <Pressable
                  onPress={() => setCover('')}
                  style={styles.coverClearBtn}
                  hitSlop={6}
                >
                  <Ionicons name="close" size={16} color={colors.danger} />
                </Pressable>
              ) : null}
            </View>
            {cover ? (
              <Image source={{ uri: cover }} style={styles.coverPreview} />
            ) : (
              <View style={styles.coverPlaceholder}>
                <Ionicons name="image-outline" size={32} color={colors.muted} />
                <Text style={styles.coverPlaceholderText}>Aucune image sélectionnée</Text>
              </View>
            )}

            {/* Lieu / ville */}
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Lieu</Text>
                <TextInput
                  value={lieu}
                  onChangeText={setLieu}
                  placeholder="Ex. CHU de Yaoundé"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Ville</Text>
                <TextInput
                  value={ville}
                  onChangeText={setVille}
                  placeholder="Ex. Yaoundé"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>
            </View>

            {/* Date / heure */}
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Date (AAAA-MM-JJ)</Text>
                <TextInput
                  value={date}
                  onChangeText={setDate}
                  placeholder="2026-12-20"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Heure (HH:MM)</Text>
                <TextInput
                  value={heure}
                  onChangeText={setHeure}
                  placeholder="09:00"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>
            </View>

            {/* Durée / capacité */}
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Durée (min)</Text>
                <TextInput
                  value={dureeMinutes}
                  onChangeText={setDureeMinutes}
                  placeholder="120"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Capacité (optionnel)</Text>
                <TextInput
                  value={capacite}
                  onChangeText={setCapacite}
                  placeholder="120"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
            </View>

            {/* Promoteur */}
            <Text style={styles.fieldLabel}>Promoteur</Text>
            <View style={styles.promoteurForm}>
              <Pressable onPress={pickPromoteurPhoto} style={styles.promoteurPhotoBtn}>
                {promoteurPhoto ? (
                  <Image
                    source={{ uri: promoteurPhoto }}
                    style={styles.promoteurPhotoPreview}
                  />
                ) : (
                  <Ionicons name="camera-outline" size={20} color={colors.primary} />
                )}
              </Pressable>
              <View style={{ flex: 1, gap: space.xs }}>
                <TextInput
                  value={promoteurNom}
                  onChangeText={setPromoteurNom}
                  placeholder="Nom du promoteur"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
                <TextInput
                  value={promoteurPoste}
                  onChangeText={setPromoteurPoste}
                  placeholder="Poste (ex. Directrice DPS)"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>
            </View>
            <Pressable onPress={pickPromoteurPhoto} style={styles.promoteurPhotoLink}>
              <Ionicons name="image-outline" size={14} color={colors.primary} />
              <Text style={styles.promoteurPhotoLinkText}>
                {promoteurPhoto ? 'Changer la photo' : 'Ajouter une photo'}
              </Text>
            </Pressable>

            {/* Partenaires */}
            <Text style={styles.fieldLabel}>Partenaires (séparés par virgule)</Text>
            <TextInput
              value={partenairesText}
              onChangeText={setPartenairesText}
              placeholder="OMS, UNICEF, Croix-Rouge"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />

            {/* Catégorie */}
            <Text style={styles.fieldLabel}>Catégorie</Text>
            <View style={styles.chipsRow}>
              {(['depistage', 'vaccination', 'atelier', 'campagne'] as const).map((c) => {
                const active = categorie === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategorie(c)}
                    style={[styles.catChipChoice, active && styles.catChipChoiceActive]}
                  >
                    <Text
                      style={[
                        styles.catChipChoiceText,
                        active && styles.catChipChoiceTextActive,
                      ]}
                    >
                      {CATEGORIE_LABEL[c]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Statut */}
            <Text style={styles.fieldLabel}>Statut</Text>
            <View style={styles.statusGrid}>
              {(['planifie', 'publie', 'termine'] as const).map((s) => {
                const active = statut === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => setStatut(s)}
                    style={[styles.statusChoice, active && styles.statusChoiceActive]}
                  >
                    <Text
                      style={[
                        styles.statusChoiceText,
                        active && styles.statusChoiceTextActive,
                      ]}
                    >
                      {STATUT_LABEL[s]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Programme */}
            <Text style={styles.fieldLabel}>Programme</Text>
            {programme.length > 0 ? (
              <View style={styles.programList}>
                {programme.map((p, i) => (
                  <View key={`${p.heure}-${i}`} style={styles.programItem}>
                    <Text style={styles.programHeure}>{p.heure}</Text>
                    <Text style={styles.programTitre} numberOfLines={1}>
                      {p.titre}
                    </Text>
                    <Pressable onPress={() => removeEtape(i)} hitSlop={6}>
                      <Ionicons name="close-circle" size={16} color={colors.muted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
            <View style={styles.programAddRow}>
              <TextInput
                value={newEtapeHeure}
                onChangeText={setNewEtapeHeure}
                placeholder="09:00"
                placeholderTextColor={colors.muted}
                style={[styles.input, { width: 80 }]}
              />
              <TextInput
                value={newEtapeTitre}
                onChangeText={setNewEtapeTitre}
                placeholder="Titre de l’étape"
                placeholderTextColor={colors.muted}
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable onPress={addEtape} style={styles.programAddBtn}>
                <Ionicons name="add" size={18} color="#FFFFFF" />
              </Pressable>
            </View>

            {/* Actions */}
            <View style={styles.modalActions}>
              <Pressable onPress={onClose} style={[styles.modalBtn, styles.modalBtnGhost]}>
                <Text style={styles.modalBtnGhostText}>Annuler</Text>
              </Pressable>
              <Pressable
                onPress={submit}
                disabled={!valid}
                style={[
                  styles.modalBtn,
                  styles.modalBtnPrimary,
                  !valid && styles.modalBtnOff,
                ]}
              >
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                <Text style={styles.modalBtnPrimaryText}>
                  {event ? 'Enregistrer' : 'Créer'}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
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
    gap: space.md,
  },

  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  title: { ...font.h2, color: colors.ink },
  lede: { ...font.body, color: colors.inkSoft, marginTop: 4 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  ctaText: { fontFamily: 'Comfortaa_700Bold', fontSize: 12, color: '#FFFFFF' },

  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 12, color: colors.inkSoft },
  tabTextActive: { color: '#FFFFFF' },
  tabCount: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sandDeep,
  },
  tabCountActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
  tabCountText: { fontFamily: 'Comfortaa_700Bold', fontSize: 10, color: colors.inkSoft },
  tabCountTextActive: { color: '#FFFFFF' },

  grid: { gap: space.md },
  gridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: space.md,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    overflow: 'hidden',
    ...shadow.soft,
  },
  cardWide: { width: '48.5%' },

  coverWrap: { position: 'relative', width: '100%', height: 150 },
  coverWrapWide: { height: 180 },
  cover: { width: '100%', height: '100%' },
  coverShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 12, 16, 0.22)',
  },

  cornerTL: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    gap: 6,
  },
  cornerTR: { position: 'absolute', top: 10, right: 10 },
  cornerBL: { position: 'absolute', bottom: 10, left: 10 },

  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.sandDeep,
  },
  badgePublie: { backgroundColor: colors.calmSoft },
  badgePlanifie: { backgroundColor: colors.warningSoft },
  badgeTermine: { backgroundColor: colors.surface },
  badgeText: { fontFamily: 'Comfortaa_700Bold', fontSize: 10, color: colors.inkSoft },
  badgeTextPublie: { color: colors.calm },
  badgeTextPlanifie: { color: colors.warning },
  badgeTextTermine: { color: colors.muted },
  badgeTextLight: { fontFamily: 'Comfortaa_700Bold', fontSize: 10, color: '#FFFFFF' },

  dateTile: {
    width: 48,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  dateDay: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 18,
    color: colors.ink,
    lineHeight: 22,
  },
  dateMonth: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 0.6,
  },

  locBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(5, 12, 16, 0.55)',
    maxWidth: 200,
  },
  locBadgeText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: '#FFFFFF',
    flexShrink: 1,
  },

  cardBody: { padding: space.md, gap: 10 },
  eventTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 16,
    color: colors.ink,
    lineHeight: 22,
  },
  eventDesc: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    lineHeight: 18,
  },

  metaGrid: { gap: 8 },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
  },
  metaIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  metaLabel: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  metaValue: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.ink,
    marginTop: 1,
  },

  fillBlock: { gap: 6 },
  fillHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fillLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fillText: { ...font.small, fontSize: 12, color: colors.inkSoft },
  fullTag: { fontFamily: 'Comfortaa_700Bold', fontSize: 10, color: colors.warning },
  fillTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.sandDeep,
    overflow: 'hidden',
  },
  fillBar: { height: '100%', borderRadius: 3, backgroundColor: colors.primary },

  /* Promoteur dans la carte */
  promoteurRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 13,
    color: colors.ink,
  },
  promoteurPoste: {
    ...font.small,
    fontSize: 11,
    color: colors.inkSoft,
    marginTop: 1,
  },

  partnerChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  partnerChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.sand,
  },
  partnerChipText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 10,
    color: colors.inkSoft,
  },
  morePartners: { ...font.small, fontSize: 10, color: colors.muted, alignSelf: 'center' },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  footerLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerTimer: { fontFamily: 'Comfortaa_700Bold', fontSize: 11 },
  footerProgram: { ...font.small, fontSize: 11, color: colors.muted },
  cardActions: { flexDirection: 'row', gap: 2 },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  empty: {
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.xxxl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  emptyTitle: { fontFamily: 'Comfortaa_700Bold', fontSize: 15, color: colors.ink },
  emptyText: { ...font.small, fontSize: 13, color: colors.muted, textAlign: 'center' },

  /* Modale */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 30, 0.5)',
  },
  modalScroll: { flex: 1, padding: space.lg },
  modalCard: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.sm,
    ...shadow.card,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  modalTitle: { fontFamily: 'Comfortaa_700Bold', fontSize: 16, color: colors.ink },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sand,
  },

  fieldLabel: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: colors.inkSoft,
    marginTop: space.sm,
  },
  input: {
    ...font.body,
    fontSize: 14,
    color: colors.ink,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.sand,
  },
  textarea: {
    ...font.body,
    fontSize: 14,
    color: colors.ink,
    minHeight: 70,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.sand,
    textAlignVertical: 'top',
  },
  row2: { flexDirection: 'row', gap: space.sm },

  /* Image picker */
  coverPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.xs,
  },
  coverPickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    backgroundColor: colors.primarySoft,
  },
  coverPickerBtnText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.primary,
  },
  coverClearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dangerSoft,
  },
  coverPreview: {
    width: '100%',
    height: 160,
    borderRadius: radius.md,
    marginTop: space.sm,
    backgroundColor: colors.sandDeep,
  },
  coverPlaceholder: {
    width: '100%',
    height: 100,
    borderRadius: radius.md,
    marginTop: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.sand,
    borderWidth: 1,
    borderColor: colors.line,
    borderStyle: 'dashed',
  },
  coverPlaceholderText: {
    ...font.small,
    fontSize: 12,
    color: colors.muted,
  },

  /* Promoteur dans la modale */
  promoteurForm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.xs,
  },
  promoteurPhotoBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  promoteurPhotoPreview: {
    width: '100%',
    height: '100%',
  },
  promoteurPhotoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: space.xs,
    paddingVertical: 4,
  },
  promoteurPhotoLinkText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: colors.primary,
  },

  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  catChipChoice: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  catChipChoiceActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  catChipChoiceText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 12,
    color: colors.inkSoft,
  },
  catChipChoiceTextActive: { color: colors.primary },

  statusGrid: { flexDirection: 'row', gap: space.xs },
  statusChoice: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  statusChoiceActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  statusChoiceText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 12,
    color: colors.inkSoft,
  },
  statusChoiceTextActive: { color: colors.primary },

  programList: { gap: 4, marginBottom: space.xs },
  programItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.sand,
  },
  programHeure: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.primary,
    width: 50,
  },
  programTitre: { flex: 1, ...font.small, fontSize: 12, color: colors.inkSoft },
  programAddRow: { flexDirection: 'row', gap: space.xs, alignItems: 'center' },
  programAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },

  modalActions: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  modalBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: radius.md,
  },
  modalBtnPrimary: { backgroundColor: colors.primary },
  modalBtnPrimaryText: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: '#FFFFFF' },
  modalBtnGhost: { backgroundColor: colors.sand },
  modalBtnGhostText: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: colors.inkSoft },
  modalBtnOff: { opacity: 0.4 },
});