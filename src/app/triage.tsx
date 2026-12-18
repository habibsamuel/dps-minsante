import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { Master } from '@/components/layout';
import { Button, OptionCard, Progress } from '@/components/ui';
import { T } from '@/components/ui/T';
import {
  evaluate,
  PRE_QUESTIONS,
  questionMaladie,
  type Answers,
} from '@/lib/triage';
import { useTriage } from '@/store';
import { colors, font, radius, space } from '@/theme';

export default function TriageScreen() {
  const router = useRouter();
  const { answers, setAnswer, setResult } = useTriage();
  const [index, setIndex] = useState(0);
  const [texteLibre, setTexteLibre] = useState(
    typeof answers.maladie_autre === 'string' ? answers.maladie_autre : '',
  );
  const lock = useRef(false);

  const questions = useMemo(() => [...PRE_QUESTIONS, questionMaladie], []);

  const question = questions[index];
  const isLast = index === questions.length - 1;
  const isPre = index < PRE_QUESTIONS.length;
  const currentValue = question ? answers[question.id] : undefined;

  function finish(finalAnswers: Answers) {
    if (lock.current) return;
    lock.current = true;
    setResult(evaluate(finalAnswers));
    router.replace('/communaute');
  }

  function goNext(value: string) {
    if (!question) return;
    const merged: Answers = { ...answers, [question.id]: value };
    setAnswer(question.id, value);

    if (isLast) {
      if (value === 'autre') {
        setAnswer('maladie_autre', texteLibre.trim());
        merged.maladie_autre = texteLibre.trim();
      }
      finish(merged);
    } else {
      setIndex((prev) => prev + 1);
    }
  }

  function selectSingle(value: string) {
    if (lock.current || !question) return;

    // Pour la dernière question (maladie), on attend la confirmation
    // via le bouton "Vérifier mon résultat".
    if (isLast) {
      setAnswer(question.id, value);
      return;
    }

    lock.current = true;
    setTimeout(() => {
      goNext(value);
      lock.current = false;
    }, 140);
  }

  function back() {
    if (index === 0) {
      router.back();
    } else {
      setIndex((prev) => prev - 1);
    }
  }

  if (!question) return null;

  const progress = (index + 1) / questions.length;
  const peutValider =
    isLast &&
    typeof currentValue === 'string' &&
    (currentValue !== 'autre' || texteLibre.trim().length >= 3);

  return (
    <Master title="Évaluation">
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={index === 0 ? 'Quitter' : 'Retour'}
            onPress={back}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && styles.backBtnPressed,
            ]}
          >
            <Ionicons
              name={index === 0 ? 'close' : 'chevron-back'}
              size={16}
              color={colors.primary}
            />
            <T style={styles.backBtnText}>
              {index === 0 ? 'Quitter' : 'Retour'}
            </T>
          </Pressable>

          <View style={styles.stepPill}>
            <T style={styles.stepPillText}>
              {`Étape ${index + 1} / ${questions.length}`}
            </T>
          </View>
        </View>

        <Progress value={progress} />

        {isPre ? (
          <View style={styles.infoBanner}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={colors.primary}
            />
            <T style={styles.infoBannerText}>
              Ces informations nous aident à mieux vous orienter dans l’application.
            </T>
          </View>
        ) : null}

        {isLast ? (
          <View style={styles.infoBanner}>
            <Ionicons
              name="medkit-outline"
              size={16}
              color={colors.primary}
            />
            <T style={styles.infoBannerText}>
              Choisissez la maladie ou le symptôme principal.
            </T>
          </View>
        ) : null}

        <View style={styles.category}>
          <Ionicons
            name={isPre ? 'person-outline' : 'medkit-outline'}
            size={13}
            color={colors.primary}
          />
          <T style={styles.categoryText}>
            {isPre ? 'Profil' : 'Maladie'}
          </T>
        </View>

        <T style={styles.question}>{question.title}</T>
        {question.hint ? <T style={styles.hint}>{question.hint}</T> : null}

        <View style={styles.options}>
          {question.options.map((option) => (
            <OptionCard
              key={option.value}
              label={option.label}
              sub={option.sub}
              selected={currentValue === option.value}
              onPress={() => selectSingle(option.value)}
            />
          ))}
        </View>

        {isLast && currentValue === 'autre' ? (
          <View style={styles.autreWrap}>
            <T style={styles.autreLabel}>
              Précisez la maladie ou le symptôme
            </T>
            <TextInput
              value={texteLibre}
              onChangeText={setTexteLibre}
              placeholder="Ex. douleur au ventre, éruption cutanée…"
              placeholderTextColor={colors.muted}
              style={styles.autreInput}
              autoFocus
            />
          </View>
        ) : null}

        {isLast ? (
          <View style={styles.nextBtnWrap}>
            <Button
              label="Vérifier mon résultat"
              onPress={() => {
                if (peutValider && typeof currentValue === 'string') {
                  goNext(currentValue);
                }
              }}
              disabled={!peutValider}
            />
          </View>
        ) : null}
      </View>
    </Master>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
    gap: space.sm,
  },
  backBtn: {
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
  backBtnPressed: { opacity: 0.7 },
  backBtnText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.primary,
  },
  stepPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  stepPillText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 11,
    color: colors.primary,
    letterSpacing: 0.3,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: space.sm,
    padding: space.md,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  infoBannerText: {
    flex: 1,
    fontFamily: 'Comfortaa_500Medium',
    fontSize: 12,
    color: colors.primary,
    lineHeight: 18,
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginTop: space.lg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  categoryText: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 10,
    color: colors.primary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  question: { ...font.h2, color: colors.ink, marginTop: space.md },
  hint: { ...font.small, color: colors.inkSoft, marginTop: space.sm, lineHeight: 20 },
  options: { marginTop: space.xl, gap: space.sm },
  autreWrap: { marginTop: space.md, gap: 6 },
  autreLabel: {
    fontFamily: 'Comfortaa_700Bold',
    fontSize: 12,
    color: colors.inkSoft,
  },
  autreInput: {
    ...font.body,
    fontSize: 14,
    color: colors.ink,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  nextBtnWrap: { marginTop: space.lg },
});