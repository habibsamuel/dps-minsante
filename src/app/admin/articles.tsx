import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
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
import { ARTICLES, CATEGORIES, CATEGORIE_BY_SLUG, type CategorieSlug } from '@/lib/sante';
import { colors, font, radius, shadow, space } from '@/theme';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type StatutArticle = 'publie' | 'brouillon' | 'archive';

type AdminArticle = {
  key: string;
  titre: string;
  extrait: string;
  cover: string;
  categorie: CategorieSlug;
  auteur: string;
  publishedAt: string;
  vues: number;
  likes: number;
  commentaires: number;
  statut: StatutArticle;
};

/* ------------------------------------------------------------------ */
/*  Adapter les articles existants                                     */
/* ------------------------------------------------------------------ */

const AUTEUR_NOM: Record<string, string> = {
  amina: 'Dr Amina Ngo Bell',
  estelle: 'Dr Estelle Mballa',
  carnel: 'Carnel Tchoumi',
  dorinal: 'Dorinal Kamdem',
  nadege: 'Nadège Fotso',
  paul: 'Dr Paul Essomba',
};

function toAdmin(a: (typeof ARTICLES)[number], i: number): AdminArticle {
  return {
    key: a.key,
    titre: a.titre,
    extrait: a.extrait,
    cover: a.cover,
    categorie: a.categorie,
    auteur: AUTEUR_NOM[a.auteurId] ?? 'Auteur',
    publishedAt: a.publishedAt,
    vues: a.vues,
    likes: a.likes,
    commentaires: a.commentaires.length,
    statut: i % 5 === 4 ? 'brouillon' : 'publie',
  };
}

const INITIAL: AdminArticle[] = ARTICLES.map(toAdmin);

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function AdminArticles() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [articles, setArticles] = useState<AdminArticle[]>(INITIAL);
  const [query, setQuery] = useState('');
  const [filtre, setFiltre] = useState<CategorieSlug | 'tous'>('tous');
  const [statutFiltre, setStatutFiltre] = useState<StatutArticle | 'tous'>('tous');
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<AdminArticle | null>(null);

  const liste = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (filtre !== 'tous' && a.categorie !== filtre) return false;
      if (statutFiltre !== 'tous' && a.statut !== statutFiltre) return false;
      if (q && !a.titre.toLowerCase().includes(q) && !a.auteur.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [articles, query, filtre, statutFiltre]);

  const nbPublies = useMemo(
    () => articles.filter((a) => a.statut === 'publie').length,
    [articles],
  );

  const openNew = () => {
    setEditing(null);
    setEditOpen(true);
  };

  const openEdit = (a: AdminArticle) => {
    setEditing(a);
    setEditOpen(true);
  };

  const save = (data: {
    titre: string;
    extrait: string;
    categorie: CategorieSlug;
    statut: StatutArticle;
  }) => {
    if (editing) {
      setArticles((prev) =>
        prev.map((a) => (a.key === editing.key ? { ...a, ...data } : a)),
      );
    } else {
      const now = new Date().toISOString().slice(0, 10);
      const newArt: AdminArticle = {
        key: `new-${Date.now()}`,
        titre: data.titre,
        extrait: data.extrait,
        cover:
          'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70',
        categorie: data.categorie,
        auteur: 'Admin DPS',
        publishedAt: now,
        vues: 0,
        likes: 0,
        commentaires: 0,
        statut: data.statut,
      };
      setArticles((prev) => [newArt, ...prev]);
    }
    setEditOpen(false);
  };

  const toggleStatut = (key: string) => {
    setArticles((prev) =>
      prev.map((a) =>
        a.key === key
          ? { ...a, statut: a.statut === 'publie' ? 'brouillon' : 'publie' }
          : a,
      ),
    );
  };

  const supprimer = (key: string) => {
    setArticles((prev) => prev.filter((a) => a.key !== key));
  };

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <T style={styles.title}>Articles</T>
          <T style={styles.lede}>
            {`${articles.length} articles · ${nbPublies} publiés`}
          </T>
        </View>
        <Pressable
          onPress={openNew}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={styles.ctaText}>Nouvel article</Text>
        </Pressable>
      </View>

      {/* Recherche */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={16} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher par titre ou auteur…"
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={6}>
            <Ionicons name="close-circle" size={16} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {/* Filtres catégories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <Pressable
          onPress={() => setFiltre('tous')}
          style={[styles.chip, filtre === 'tous' && styles.chipActive]}
        >
          <T style={[styles.chipText, filtre === 'tous' && styles.chipTextActive]}>
            Tous
          </T>
        </Pressable>
        {CATEGORIES.map((c) => {
          const active = filtre === c.slug;
          return (
            <Pressable
              key={c.slug}
              onPress={() => setFiltre(c.slug)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <View style={[styles.chipDot, { backgroundColor: c.color }]} />
              <T style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</T>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Filtres statut */}
      <View style={styles.statusRow}>
        {(['tous', 'publie', 'brouillon', 'archive'] as const).map((s) => {
          const active = statutFiltre === s;
          const label =
            s === 'tous'
              ? 'Tous'
              : s === 'publie'
                ? 'Publiés'
                : s === 'brouillon'
                  ? 'Brouillons'
                  : 'Archivés';
          return (
            <Pressable
              key={s}
              onPress={() => setStatutFiltre(s)}
              style={[styles.statusChip, active && styles.statusChipActive]}
            >
              <T style={[styles.statusText, active && styles.statusTextActive]}>{label}</T>
            </Pressable>
          );
        })}
      </View>

      {/* Grille d'articles */}
      {liste.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="newspaper-outline" size={32} color={colors.muted} />
          <T style={styles.emptyTitle}>Aucun article</T>
          <T style={styles.emptyText}>
            {query || filtre !== 'tous' || statutFiltre !== 'tous'
              ? 'Essaie une autre recherche ou change les filtres.'
              : 'Commence par créer un nouvel article.'}
          </T>
        </View>
      ) : (
        <View style={[styles.grid, isWide && styles.gridWide]}>
          {liste.map((a) => (
            <ArticleCard
              key={a.key}
              article={a}
              isWide={isWide}
              onEdit={() => openEdit(a)}
              onToggle={() => toggleStatut(a.key)}
              onDelete={() => supprimer(a.key)}
            />
          ))}
        </View>
      )}

      {/* Modale */}
      <ArticleEditModal
        visible={editOpen}
        article={editing}
        onClose={() => setEditOpen(false)}
        onSave={save}
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte article (grille)                                             */
/* ------------------------------------------------------------------ */

function ArticleCard({
  article,
  isWide,
  onEdit,
  onToggle,
  onDelete,
}: {
  article: AdminArticle;
  isWide: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const cat = CATEGORIE_BY_SLUG[article.categorie];
  const publie = article.statut === 'publie';

  return (
    <View style={[styles.card, isWide && styles.cardWide]}>
      {/* Cover + badge */}
      <View style={styles.coverWrap}>
        <Image source={{ uri: article.cover }} style={styles.cover} />
        <View style={[styles.catBadge, { backgroundColor: cat.color }]}>
          <T style={styles.catBadgeText}>{cat.label}</T>
        </View>
        <View
          style={[
            styles.statusBadge,
            article.statut === 'publie' && styles.statusPublie,
            article.statut === 'brouillon' && styles.statusBrouillon,
            article.statut === 'archive' && styles.statusArchive,
          ]}
        >
          <T
            style={[
              styles.statusBadgeText,
              article.statut === 'publie' && styles.statusBadgeTextPublie,
              article.statut === 'brouillon' && styles.statusBadgeTextBrouillon,
              article.statut === 'archive' && styles.statusBadgeTextArchive,
            ]}
          >
            {article.statut === 'publie'
              ? 'Publié'
              : article.statut === 'brouillon'
                ? 'Brouillon'
                : 'Archivé'}
          </T>
        </View>
      </View>

      {/* Corps */}
      <View style={styles.body}>
        <Text style={styles.titre} numberOfLines={2}>
          {article.titre}
        </Text>
        <Text style={styles.extrait} numberOfLines={2}>
          {article.extrait}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaAuteur} numberOfLines={1}>
            {article.auteur}
          </Text>
          <Text style={styles.metaSep}>·</Text>
          <Text style={styles.metaDate}>{article.publishedAt}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons name="eye-outline" size={12} color={colors.muted} />
            <Text style={styles.statText}>{article.vues}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="heart-outline" size={12} color={colors.muted} />
            <Text style={styles.statText}>{article.likes}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="chatbubble-outline" size={12} color={colors.muted} />
            <Text style={styles.statText}>{article.commentaires}</Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable
          onPress={onToggle}
          style={[styles.actionBtn, publie && styles.actionBtnPrimary]}
        >
          <Ionicons
            name={publie ? 'eye' : 'eye-off-outline'}
            size={15}
            color={publie ? '#FFFFFF' : colors.inkSoft}
          />
          <Text style={[styles.actionText, publie && styles.actionTextPrimary]}>
            {publie ? 'Dépublier' : 'Publier'}
          </Text>
        </Pressable>
        <Pressable onPress={onEdit} style={styles.actionBtn}>
          <Ionicons name="create-outline" size={15} color={colors.inkSoft} />
          <Text style={styles.actionText}>Modifier</Text>
        </Pressable>
        <Pressable onPress={onDelete} style={[styles.actionBtn, styles.actionBtnDanger]}>
          <Ionicons name="trash-outline" size={15} color={colors.danger} />
        </Pressable>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Modale d'édition / création                                        */
/* ------------------------------------------------------------------ */

function ArticleEditModal({
  visible,
  article,
  onClose,
  onSave,
}: {
  visible: boolean;
  article: AdminArticle | null;
  onClose: () => void;
  onSave: (data: {
    titre: string;
    extrait: string;
    categorie: CategorieSlug;
    statut: StatutArticle;
  }) => void;
}) {
  const [titre, setTitre] = useState('');
  const [extrait, setExtrait] = useState('');
  const [categorie, setCategorie] = useState<CategorieSlug>('education');
  const [statut, setStatut] = useState<StatutArticle>('brouillon');

  const [lastVisible, setLastVisible] = useState(false);
  if (visible !== lastVisible) {
    setLastVisible(visible);
    if (visible) {
      if (article) {
        setTitre(article.titre);
        setExtrait(article.extrait);
        setCategorie(article.categorie);
        setStatut(article.statut);
      } else {
        setTitre('');
        setExtrait('');
        setCategorie('education');
        setStatut('brouillon');
      }
    }
  }

  const valid = titre.trim().length >= 3 && extrait.trim().length >= 10;

  const submit = () => {
    if (!valid) return;
    onSave({ titre: titre.trim(), extrait: extrait.trim(), categorie, statut });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.modalCard}>
          <View style={styles.modalHead}>
            <Text style={styles.modalTitle}>
              {article ? 'Modifier l’article' : 'Nouvel article'}
            </Text>
            <Pressable onPress={onClose} style={styles.modalClose} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.inkSoft} />
            </Pressable>
          </View>

          <Text style={styles.fieldLabel}>Titre</Text>
          <TextInput
            value={titre}
            onChangeText={setTitre}
            placeholder="Ex. Comprendre le paludisme"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Extrait</Text>
          <TextInput
            value={extrait}
            onChangeText={setExtrait}
            placeholder="Résumé court affiché sur la carte de l’article…"
            placeholderTextColor={colors.muted}
            multiline
            style={styles.textarea}
          />

          <Text style={styles.fieldLabel}>Catégorie</Text>
          <View style={styles.catGrid}>
            {CATEGORIES.map((c) => {
              const active = categorie === c.slug;
              return (
                <Pressable
                  key={c.slug}
                  onPress={() => setCategorie(c.slug)}
                  style={[styles.catChip, active && styles.catChipActive]}
                >
                  <View style={[styles.chipDot, { backgroundColor: c.color }]} />
                  <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                    {c.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Statut</Text>
          <View style={styles.statusGrid}>
            {(['brouillon', 'publie', 'archive'] as const).map((s) => {
              const active = statut === s;
              const label =
                s === 'publie' ? 'Publié' : s === 'brouillon' ? 'Brouillon' : 'Archivé';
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
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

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
                {article ? 'Enregistrer' : 'Publier'}
              </Text>
            </Pressable>
          </View>
        </View>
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

  /* Recherche */
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: space.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 8,
  },

  /* Filtres catégories */
  filters: { gap: space.xs, paddingVertical: space.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipDot: { width: 7, height: 7, borderRadius: 4 },
  chipText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 12,
    color: colors.inkSoft,
  },
  chipTextActive: { color: '#FFFFFF' },

  /* Filtres statut */
  statusRow: { flexDirection: 'row', gap: space.xs, flexWrap: 'wrap' },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  statusChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  statusText: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 11, color: colors.inkSoft },
  statusTextActive: { color: '#FFFFFF' },

  /* Grille */
  grid: { gap: space.md },
  gridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: space.md,
  },

  /* Carte */
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    overflow: 'hidden',
    ...shadow.soft,
  },
  cardWide: { width: '48.5%' },

  coverWrap: { position: 'relative', width: '100%', aspectRatio: 16 / 9 },
  cover: { width: '100%', height: '100%' },
  catBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  catBadgeText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.sandDeep,
  },
  statusPublie: { backgroundColor: colors.calmSoft },
  statusBrouillon: { backgroundColor: colors.warningSoft },
  statusArchive: { backgroundColor: colors.sandDeep },
  statusBadgeText: { fontFamily: 'Comfortaa_700Bold', fontSize: 9, color: colors.inkSoft },
  statusBadgeTextPublie: { color: colors.calm },
  statusBadgeTextBrouillon: { color: colors.warning },
  statusBadgeTextArchive: { color: colors.muted },

  body: { padding: space.md, gap: 6 },
  titre: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 14,
    color: colors.ink,
    lineHeight: 19,
  },
  extrait: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    lineHeight: 17,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  metaAuteur: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 11,
    color: colors.inkSoft,
    flexShrink: 1,
  },
  metaSep: { ...font.small, fontSize: 11, color: colors.muted, opacity: 0.6 },
  metaDate: { ...font.small, fontSize: 11, color: colors.muted },

  statsRow: {
    flexDirection: 'row',
    gap: space.md,
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statText: { ...font.small, fontSize: 11, color: colors.inkSoft },

  actions: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.sand,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  actionBtnPrimary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  actionBtnDanger: {
    flex: 0.35,
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
  },
  actionText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: colors.inkSoft,
  },
  actionTextPrimary: { color: '#FFFFFF' },

  /* État vide */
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 560,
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
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.sand,
  },
  textarea: {
    ...font.body,
    fontSize: 14,
    color: colors.ink,
    minHeight: 80,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.sand,
    textAlignVertical: 'top',
  },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  catChipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  catChipText: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 12,
    color: colors.inkSoft,
  },
  catChipTextActive: { color: colors.primary },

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