import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Master } from '@/components/layout';
import { T } from '@/components/ui/T';
import { findDoctor, type Doctor } from '@/lib/doctors';
import { ARTICLES } from '@/lib/sante';
import { colors, font, radius, shadow, space } from '@/theme';

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function DoctorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const doctor = typeof id === 'string' ? findDoctor(id) : undefined;
  const [rdvOpen, setRdvOpen] = useState(false);

  const articlesLies = useMemo(() => {
    if (!doctor) return [];
    const map: Record<string, string> = {
      Généraliste: 'education',
      Pédiatre: 'sante-enfant',
      Gynécologie: 'sante-femme',
      Dermatologie: 'prevention',
    };
    const cat = map[doctor.specialty];
    return ARTICLES.filter((a) => a.categorie === cat).slice(0, 3);
  }, [doctor]);

  if (!doctor) {
    return (
      <Master title="Médecin">
        <View style={styles.notFound}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.muted} />
          <Text style={styles.notFoundText}>Ce praticien est introuvable.</Text>
          <Pressable onPress={() => router.replace('/medecins')} style={styles.notFoundBtn}>
            <Text style={styles.notFoundBtnText}>Retour à l’annuaire</Text>
          </Pressable>
        </View>
      </Master>
    );
  }

  const call = () => {
    const phone = '+237600000000';
    Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  const goConsultation = () => {
    router.push({ pathname: '/consultation/[id]', params: { id: doctor.id } });
  };

  return (
    <Master title={doctor.name}>
      <View style={styles.container}>
        {/* ---------- En-tête ---------- */}
        <View style={styles.header}>
          <View style={styles.avatarWrap}>
            <Image source={{ uri: doctor.avatar }} style={styles.avatar} />
            {doctor.availableNow ? <View style={styles.onlineDot} /> : null}
          </View>
          <View style={styles.headerBody}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={2}>
                {doctor.name}
              </Text>
              <View style={styles.verifiedBadge}>
                <Ionicons name="shield-checkmark" size={12} color="#FFFFFF" />
                <Text style={styles.verifiedText}>Vérifié DPS</Text>
              </View>
            </View>
            <Text style={styles.specialty}>{doctor.specialty}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={13} color={colors.muted} />
              <Text style={styles.metaText}>
                {doctor.city} · {doctor.facility}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="star" size={13} color={colors.accent} />
              <Text style={styles.ratingText}>{doctor.rating.toFixed(1)}</Text>
              <Text style={styles.metaText}>({doctor.reviews} avis)</Text>
            </View>
          </View>
        </View>

        {/* ---------- Disponibilité ---------- */}
        <View
          style={[
            styles.availabilityBar,
            doctor.availableNow && styles.availabilityBarOn,
          ]}
        >
          <View style={[styles.dot, doctor.availableNow && styles.dotOn]} />
          <Text
            style={[
              styles.availabilityText,
              doctor.availableNow && styles.availabilityTextOn,
            ]}
          >
            {doctor.availability}
          </Text>
        </View>

        {/* ---------- Actions ---------- */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => setRdvOpen(true)}
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
          >
            <Ionicons name="calendar-outline" size={17} color="#FFFFFF" />
            <Text style={styles.ctaText}>Prendre rendez-vous</Text>
          </Pressable>
          <Pressable
            onPress={call}
            style={({ pressed }) => [styles.ctaOutline, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="call-outline" size={17} color={colors.primary} />
            <Text style={styles.ctaOutlineText}>Appeler</Text>
          </Pressable>
        </View>

        {/* ---------- Présentation ---------- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Présentation</Text>
          <Text style={styles.bio}>{doctor.bio}</Text>
        </View>

        {/* ---------- Informations pratiques ---------- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations pratiques</Text>
          <InfoRow icon="briefcase-outline" label="Expérience" value={`${doctor.experience} ans`} />
          <InfoRow icon="business-outline" label="Structure" value={doctor.facility} />
          <InfoRow icon="location-outline" label="Ville" value={doctor.city} />
          <InfoRow
            icon="language-outline"
            label="Langues parlées"
            value={doctor.languages.join(', ')}
          />
        </View>

        {/* ---------- Articles liés ---------- */}
        {articlesLies.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>À lire en lien avec sa spécialité</Text>
            <View style={styles.articles}>
              {articlesLies.map((a) => (
                <Pressable
                  key={a.key}
                  onPress={() => router.push('/sante')}
                  style={({ pressed }) => [styles.articleRow, pressed && { opacity: 0.85 }]}
                >
                  <Image source={{ uri: a.cover }} style={styles.articleThumb} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.articleTitle} numberOfLines={2}>
                      {a.titre}
                    </Text>
                    <Text style={styles.articleExtrait} numberOfLines={2}>
                      {a.extrait}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* ---------- Envoyer le résumé ---------- */}
        <Pressable
          onPress={goConsultation}
          style={({ pressed }) => [styles.summaryLink, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name="document-text-outline" size={18} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryLinkTitle}>Envoyer mon résumé d’évaluation</Text>
            <Text style={styles.summaryLinkSub}>
              Le médecin recevra les réponses de ton dernier triage.
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={16} color={colors.primary} />
        </Pressable>

        <Text style={styles.footnote}>
          Cet annuaire est fourni à titre indicatif. Vérifie les coordonnées avant tout déplacement.
        </Text>
      </View>

      <AppointmentModal
        visible={rdvOpen}
        doctor={doctor}
        onClose={() => setRdvOpen(false)}
      />
    </Master>
  );
}

/* ------------------------------------------------------------------ */
/*  Ligne d'info                                                       */
/* ------------------------------------------------------------------ */

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={14} color={colors.primary} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Modale de prise de rendez-vous                                     */
/* ------------------------------------------------------------------ */

function AppointmentModal({
  visible,
  doctor,
  onClose,
}: {
  visible: boolean;
  doctor: Doctor;
  onClose: () => void;
}) {
  const [motif, setMotif] = useState('');
  const [creneau, setCreneau] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);

  const creneaux = [
    "Aujourd'hui, 14h – 18h",
    'Demain matin, 8h – 12h',
    'Demain après-midi, 14h – 18h',
    'Cette semaine, au cabinet',
  ];

  const send = () => {
    // TODO FastAPI : POST /doctors/{id}/appointments
    setSent(true);
  };

  const reset = () => {
    setMotif('');
    setCreneau(null);
    setPhone('');
    setSent(false);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={reset}>
      <View style={styles.modalBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={reset} />
        <View style={styles.modalCard}>
          {sent ? (
            <View style={styles.sentWrap}>
              <View style={styles.sentIcon}>
                <Ionicons name="checkmark" size={30} color="#FFFFFF" />
              </View>
              <Text style={styles.sentTitle}>Demande envoyée</Text>
              <Text style={styles.sentText}>
                {doctor.name} recevra ta demande. Tu seras recontacté au numéro indiqué.
              </Text>
              <Pressable onPress={reset} style={styles.sentBtn}>
                <Text style={styles.sentBtnText}>Fermer</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Prendre rendez-vous</Text>
                <Pressable onPress={reset} style={styles.modalClose} hitSlop={8}>
                  <Ionicons name="close" size={18} color={colors.inkSoft} />
                </Pressable>
              </View>

              <View style={styles.modalDoctorRow}>
                <Image source={{ uri: doctor.avatar }} style={styles.modalAvatar} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.modalDoctorName} numberOfLines={1}>
                    {doctor.name}
                  </Text>
                  <Text style={styles.modalDoctorMeta}>
                    {doctor.specialty} · {doctor.city}
                  </Text>
                </View>
              </View>

              <Text style={styles.fieldLabel}>Motif de consultation</Text>
              <TextInput
                value={motif}
                onChangeText={setMotif}
                placeholder="Ex. fièvre depuis 2 jours, suivi diabète…"
                placeholderTextColor={colors.muted}
                multiline
                style={styles.textarea}
              />

              <Text style={styles.fieldLabel}>Créneau souhaité</Text>
              <View style={styles.slots}>
                {creneaux.map((c) => {
                  const active = creneau === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setCreneau(c)}
                      style={[styles.slot, active && styles.slotActive]}
                    >
                      <Text style={[styles.slotText, active && styles.slotTextActive]}>
                        {c}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>Ton numéro (pour être recontacté)</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+237 6XX XX XX XX"
                placeholderTextColor={colors.muted}
                keyboardType="phone-pad"
                style={styles.input}
              />

              <Pressable
                onPress={send}
                disabled={!motif.trim() || !creneau || phone.trim().length < 8}
                style={[
                  styles.modalCta,
                  (!motif.trim() || !creneau || phone.trim().length < 8) &&
                    styles.modalCtaOff,
                ]}
              >
                <Ionicons name="paper-plane-outline" size={16} color="#FFFFFF" />
                <Text style={styles.modalCtaText}>Envoyer la demande</Text>
              </Pressable>
            </>
          )}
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
    maxWidth: 820,
    alignSelf: 'center',
    paddingTop: space.sm,
    gap: space.lg,
  },

  /* Header */
  header: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: colors.primarySoft,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.calm,
    borderWidth: 3,
    borderColor: colors.surface,
  },
  headerBody: { flex: 1, minWidth: 0, gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  name: { ...font.h2, color: colors.ink, flexShrink: 1 },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  verifiedText: { fontFamily: 'Comfortaa_700Bold', fontSize: 10, color: '#FFFFFF' },
  specialty: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 14,
    color: colors.primary,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  metaText: { ...font.small, fontSize: 12, color: colors.muted },
  ratingText: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: colors.accent },

  /* Disponibilité */
  availabilityBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  availabilityBarOn: { backgroundColor: colors.calmSoft, borderColor: colors.calmSoft },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.muted },
  dotOn: { backgroundColor: colors.calm },
  availabilityText: {
    ...font.small,
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 13,
    color: colors.inkSoft,
  },
  availabilityTextOn: { color: colors.calm },

  /* Actions */
  actionsRow: { flexDirection: 'row', gap: space.sm },
  cta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  ctaText: { fontFamily: 'Comfortaa_700Bold', fontSize: 14, color: '#FFFFFF' },
  ctaOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  ctaOutlineText: { fontFamily: 'Comfortaa_700Bold', fontSize: 14, color: colors.primary },

  /* Sections */
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.sm,
    ...shadow.soft,
  },
  sectionTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.muted,
    textTransform: 'uppercase',
    marginBottom: space.xs,
  },
  bio: { ...font.body, fontSize: 14, color: colors.inkSoft, lineHeight: 22 },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  infoIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  infoLabel: { ...font.small, fontSize: 12, color: colors.muted, width: 110 },
  infoValue: {
    flex: 1,
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 13,
    color: colors.ink,
  },

  /* Articles liés */
  articles: { gap: space.sm },
  articleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  articleThumb: { width: 56, height: 56, borderRadius: 10 },
  articleTitle: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: colors.ink },
  articleExtrait: { ...font.small, fontSize: 11, color: colors.inkSoft, marginTop: 2 },

  /* Envoyer le résumé */
  summaryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
    backgroundColor: colors.primarySoft,
  },
  summaryLinkTitle: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 14,
    color: colors.primary,
  },
  summaryLinkSub: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
  },

  footnote: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    lineHeight: 17,
    marginBottom: space.xl,
  },

  /* Not found */
  notFound: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.xxxl,
    gap: space.sm,
  },
  notFoundText: { ...font.body, color: colors.inkSoft },
  notFoundBtn: {
    marginTop: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  notFoundBtnText: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: '#FFFFFF' },

  /* Modale RDV */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 30, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.sm,
    ...shadow.card,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.xs,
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
  modalDoctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
  },
  modalAvatar: { width: 40, height: 40, borderRadius: 20 },
  modalDoctorName: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: colors.ink },
  modalDoctorMeta: { ...font.small, fontSize: 12, color: colors.muted, marginTop: 2 },

  fieldLabel: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: colors.inkSoft,
    marginTop: space.sm,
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
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  slot: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  slotActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  slotText: { fontFamily: 'Comfortaa_600SemiBold', fontSize: 12, color: colors.inkSoft },
  slotTextActive: { color: colors.primary },

  modalCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    marginTop: space.md,
  },
  modalCtaOff: { opacity: 0.4 },
  modalCtaText: { fontFamily: 'Comfortaa_700Bold', fontSize: 14, color: '#FFFFFF' },

  sentWrap: { alignItems: 'center', gap: space.sm, paddingVertical: space.lg },
  sentIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  sentTitle: { fontFamily: 'Comfortaa_700Bold', fontSize: 17, color: colors.ink },
  sentText: {
    ...font.small,
    fontSize: 13,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 360,
  },
  sentBtn: {
    marginTop: space.md,
    paddingHorizontal: space.xl,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  sentBtnText: { fontFamily: 'Comfortaa_700Bold', fontSize: 13, color: '#FFFFFF' },
});