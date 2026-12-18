import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Master } from '@/components/layout';
import { Button, CheckCard, OptionCard, Progress } from '@/components/ui';
import { T } from '@/components/ui/T';
import {
  evaluate,
  PRE_QUESTIONS,
  questionCategorie,
  questionsForCategorie,
  type Answers,
  type CategorieId,
  type Question,
} from '@/lib/triage';
import { useTriage } from '@/store';
import { colors, font, space } from '@/theme';

export default function TriageScreen() {
  const router = useRouter();
  const { answers, setAnswer, setResult } = useTriage();
  const [index, setIndex] = useState(0);
  const lock = useRef(false);

  const categorie =
    typeof answers.categorie === 'string'
      ? (answers.categorie as CategorieId)
      : undefined;

  const questions: Question[] = useMemo(() => {
    if (!categorie) {
      return [...PRE_QUESTIONS, questionCategorie];
    }
    return [
      ...PRE_QUESTIONS,
      questionCategorie,
      ...questionsForCategorie(categorie),
    ];
  }, [categorie]);

  const question = questions[index];
  const isLast = index === questions.length - 1;
  const currentValue = question ? answers[question.id] : undefined;
  const multiValue = Array.isArray(currentValue) ? currentValue : [];
  const isPre = index < PRE_QUESTIONS.length;
  const isCategorieStep = index === PRE_QUESTIONS.length;

  function finish(finalAnswers: Answers) {
    if (lock.current) return;
    lock.current = true;
    setResult(evaluate(finalAnswers));
    router.replace('/resultat');
  }

  function goNext(value: string | string[] | undefined) {
    if (!question) return;
    const merged: Answers = { ...answers, [question.id]: value };
    setAnswer(question.id, value ?? '');
    if (isLast) {
      finish(merged);
    } else {
      setIndex((prev) => prev + 1);
      setTimeout(() => {
        lock.current = false;
      }, 60);
    }
  }

  function selectSingle(value: string) {
    if (lock.current || !question) return;
    lock.current = true;
    const merged: Answers = { ...answers, [question.id]: value };
    setAnswer(question.id, value);
    setTimeout(() => {
      if (isLast) {
        finish(merged);
      } else {
        setIndex((prev) => prev + 1);
        lock.current = false;
      }
    }, 140);
  }

  function toggleMulti(value: string) {
    if (!question) return;
    const exclusive = question.id === 'antecedents' ? 'aucun' : null;
    let next: string[];
    if (multiValue.includes(value)) {
      next = multiValue.filter((v) => v !== value);
    } else if (exclusive && value === exclusive) {
      next = [exclusive];
    } else if (exclusive) {
      next = [...multiValue.filter((v) => v !== exclusive), value];
    } else {
      next = [...multiValue, value];
    }
    setAnswer(question.id, next);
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

  return (
    <Master title="Évaluation">
      <View style={styles.container}>
        {/* En-tête : bouton retour + étape */}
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

        {/* Bandeau d'information pour les questions préalables */}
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

        {/* Bandeau pour la question de catégorie */}
        {isCategorieStep ? (
          <View style={styles.infoBanner}>
            <Ionicons
              name="compass-outline"
              size={16}
              color={colors.primary}
            />
            <T style={styles.infoBannerText}>
              Choisissez la thématique qui correspond à votre situation.
            </T>
          </View>
        ) : null}

        <View style={styles.category}>
          <Ionicons
            name={
              isPre
                ? 'person-outline'
                : isCategorieStep
                  ? 'compass-outline'
                  : 'help-circle-outline'
            }
            size={13}
            color={colors.primary}
          />
          <T style={styles.categoryText}>
            {isPre ? 'Profil' : isCategorieStep ? 'Thématique' : 'Orientation'}
          </T>
        </View>

        <T style={styles.question}>{question.title}</T>
        {question.hint ? <T style={styles.hint}>{question.hint}</T> : null}

        <View style={styles.options}>
          {question.options.map((option) => {
            if (question.type === 'multi') {
              return (
                <CheckCard
                  key={option.value}
                  label={option.label}
                  selected={multiValue.includes(option.value)}
                  onPress={() => toggleMulti(option.value)}
                />
              );
            }
            return (
              <OptionCard
                key={option.value}
                label={option.label}
                sub={option.sub}
                selected={currentValue === option.value}
                onPress={() => selectSingle(option.value)}
              />
            );
          })}
        </View>

        {question.optional ? (
          <T style={styles.skipHint}>
            Vous pouvez continuer sans rien sélectionner.
          </T>
        ) : null}

        {question.type === 'multi' && multiValue.length > 0 ? (
          <T style={styles.selectedHint}>
            {`${multiValue.length} sélectionné${multiValue.length > 1 ? 's' : ''}`}
          </T>
        ) : null}

        {/* Bouton Continuer dans la page pour les questions multi */}
        {question.type === 'multi' ? (
          <View style={styles.nextBtnWrap}>
            <Button
              label={isLast ? 'Voir le résultat' : 'Continuer'}
              onPress={() => goNext(multiValue)}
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
  skipHint: { ...font.small, color: colors.muted, marginTop: space.md, textAlign: 'center' },
  selectedHint: {
    fontFamily: 'Comfortaa_600SemiBold',
    fontSize: 12,
    color: colors.primary,
    textAlign: 'center',
    marginTop: space.md,
  },
  nextBtnWrap: { marginTop: space.lg },
});