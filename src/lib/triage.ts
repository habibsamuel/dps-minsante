/**
 * Moteur d’orientation (pré-consultation).
 * Public : 18 ans et plus.
 * Parcours : 6 questions de profil + 1 question maladie fréquente (3 choix + Autre avec saisie libre).
 * Le résultat propose une orientation sans poser de diagnostic.
 */

export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue | undefined>;

export type Option = {
  value: string;
  label: string;
  sub?: string;
};

export type Question = {
  id: string;
  title: string;
  hint?: string;
  type: 'single' | 'multi';
  options: Option[];
  optional?: boolean;
};

/* ------------------------------------------------------------------ */
/*  Régions du Cameroun                                                */
/* ------------------------------------------------------------------ */

export const REGIONS_CMR: Option[] = [
  { value: 'adamaoua', label: 'Adamaoua' },
  { value: 'centre', label: 'Centre' },
  { value: 'est', label: 'Est' },
  { value: 'extreme_nord', label: 'Extrême-Nord' },
  { value: 'littoral', label: 'Littoral' },
  { value: 'nord', label: 'Nord' },
  { value: 'nord_ouest', label: 'Nord-Ouest' },
  { value: 'ouest', label: 'Ouest' },
  { value: 'sud', label: 'Sud' },
  { value: 'sud_ouest', label: 'Sud-Ouest' },
];

/* ------------------------------------------------------------------ */
/*  Statuts matrimoniaux                                               */
/* ------------------------------------------------------------------ */

export const STATUTS_MATRIMONIAUX: Option[] = [
  { value: 'celibataire', label: 'Célibataire' },
  { value: 'marie', label: 'Marié(e)' },
  { value: 'union_libre', label: 'Union libre' },
  { value: 'veuf', label: 'Veuf / Veuve' },
  { value: 'divorce', label: 'Divorcé(e)' },
];

/* ------------------------------------------------------------------ */
/*  Maladies fréquentes — 3 choix + « Autre »                          */
/* ------------------------------------------------------------------ */

export type MaladieId = 'paludisme' | 'respiratoire' | 'digestif' | 'autre';

export const MALADIES_FREQUENTES: Option[] = [
  {
    value: 'paludisme',
    label: 'Paludisme / fièvre',
    sub: 'Fièvre, frissons, maux de tête',
  },
  {
    value: 'respiratoire',
    label: 'Toux / respiration',
    sub: 'Toux, rhume, gorge, essoufflement',
  },
  {
    value: 'digestif',
    label: 'Diarrhée / vomissements',
    sub: 'Selles liquides, vomissements, maux de ventre',
  },
  {
    value: 'autre',
    label: 'Autre',
    sub: 'Précisez dans le champ ci-dessous',
  },
];

/* ------------------------------------------------------------------ */
/*  Questions préalables (profil) — public 18+                         */
/* ------------------------------------------------------------------ */

export const PRE_QUESTIONS: Question[] = [
  {
    id: 'pre_age',
    title: 'Quelle est votre tranche d’âge ?',
    hint: 'L’application est réservée aux 18 ans et plus.',
    type: 'single',
    options: [
      { value: '18_39', label: '18 à 39 ans' },
      { value: '40_64', label: '40 à 64 ans' },
      { value: '65plus', label: '65 ans et plus' },
    ],
  },
  {
    id: 'pre_sexe',
    title: 'Quel est votre sexe ?',
    hint: 'Utile pour certaines questions de santé.',
    type: 'single',
    options: [
      { value: 'femme', label: 'Femme' },
      { value: 'homme', label: 'Homme' },
    ],
  },
  {
    id: 'pre_langue',
    title: 'Dans quelle langue préférez-vous être orienté(e) ?',
    hint: 'La langue choisie ici nous aide à personnaliser l’accueil.',
    type: 'single',
    options: [
      { value: 'fr', label: 'Français' },
      { value: 'en', label: 'English' },
      { value: 'ff', label: 'Fulfulde' },
      { value: 'ha', label: 'Hausa' },
      { value: 'ln', label: 'Lingála' },
      { value: 'ee', label: 'Eʋegbe' },
      { value: 'bm', label: 'Bamanankan' },
      { value: 'yo', label: 'Yorùbá' },
    ],
  },
  {
    id: 'pre_statut',
    title: 'Quel est votre statut matrimonial ?',
    type: 'single',
    options: STATUTS_MATRIMONIAUX,
  },
  {
    id: 'pre_residence',
    title: 'Dans quelle région résidez-vous ?',
    hint: 'Cela nous aide à vous orienter vers les structures proches.',
    type: 'single',
    options: REGIONS_CMR,
  },
  {
    id: 'pre_origine',
    title: 'Quelle est votre région d’origine ?',
    hint: 'Optionnel — utile pour certains messages de prévention.',
    type: 'single',
    optional: true,
    options: REGIONS_CMR,
  },
];

/* ------------------------------------------------------------------ */
/*  Question maladie — 3 choix + Autre                                  */
/* ------------------------------------------------------------------ */

export const questionMaladie: Question = {
  id: 'maladie',
  title: 'Quelle est la maladie ou le symptôme principal ?',
  hint: 'Choisissez une maladie fréquente, ou « Autre » pour saisir librement.',
  type: 'single',
  options: MALADIES_FREQUENTES,
};

/**
 * Export de compatibilité (pour index.tsx qui affiche `questions.length`).
 */
export const questions: Question[] = [...PRE_QUESTIONS, questionMaladie];

/* ------------------------------------------------------------------ */
/*  Résultat d’orientation                                             */
/* ------------------------------------------------------------------ */

export type Level = 'urgence' | 'consultation' | 'surveillance';

export type TriageResult = {
  level: Level;
  score: number;
  redFlags: string[];
  reasons: string[];
  title: string;
  summary: string;
  advice: string[];
  maladie: MaladieId;
};

const RED_FLAGS: Record<string, string> = {
  boire: 'Impossible de boire ou de garder les liquides',
  sang: 'Du sang dans les selles ou les vomissements',
  thorax: 'Douleur dans la poitrine',
  respirer: 'Difficulté à respirer',
  conscience: 'Perte de connaissance ou somnolence inhabituelle',
  convulsions: 'Convulsions',
  saignement: 'Saignement pendant la grossesse',
  yeux_creux: 'Yeux creux, bouche sèche',
  somnolence: 'Très somnolent',
  oedemes: 'Jambes gonflées',
};

export function evaluate(answers: Answers): TriageResult {
  const maladie = (
    typeof answers.maladie === 'string' ? answers.maladie : 'autre'
  ) as MaladieId;

  const redFlags: string[] = [];
  // On ne fait plus de questionnaire détaillé par catégorie.
  // On se base sur la maladie choisie et les signes éventuels saisis en texte libre.

  const texteLibre =
    typeof answers.maladie_autre === 'string'
      ? answers.maladie_autre.toLowerCase()
      : '';

  if (texteLibre.includes('sang') || texteLibre.includes('respir')) {
    redFlags.push('Signe évoqué dans la description libre');
  }

  const reasons: string[] = [];

  if (maladie === 'paludisme') {
    reasons.push('Fièvre ou paludisme évoqué');
  }
  if (maladie === 'respiratoire') {
    reasons.push('Toux ou difficulté respiratoire évoquée');
  }
  if (maladie === 'digestif') {
    reasons.push('Diarrhée ou vomissements évoqués');
  }

  const advice: string[] = [];

  if (redFlags.length > 0) {
    return {
      level: 'urgence',
      score: 2,
      redFlags,
      reasons,
      title: 'Une consultation rapide est recommandée',
      summary:
        'Vos réponses contiennent un ou plusieurs signes qui doivent être évalués sans attendre.',
      advice: [
        'Rendez-vous au centre de santé le plus proche, ou faites-vous accompagner.',
        'Ne restez pas seul(e) pendant les prochaines heures.',
        'Ne prenez pas de médicament sans avis si vous n’en avez pas l’habitude.',
      ],
      maladie,
    };
  }

  if (maladie === 'paludisme' || maladie === 'respiratoire' || maladie === 'digestif') {
    return {
      level: 'consultation',
      score: 1,
      redFlags: [],
      reasons,
      title: 'Un médecin devrait vous voir',
      summary:
        'Ce n’est pas forcément grave, mais les signes décrits justifient un avis médical plutôt qu’une simple surveillance.',
      advice: [
        'Choisissez un médecin dans l’annuaire et envoyez-lui le résumé de votre évaluation.',
        'Notez l’heure de chaque symptôme nouveau ou qui s’aggrave.',
        'Si cela se dégrade avant l’avis, refaites l’évaluation.',
      ],
      maladie,
    };
  }

  advice.push('Reposez-vous et surveillez l’évolution.');
  advice.push('Notez ce qui a changé et depuis quand.');

  return {
    level: 'surveillance',
    score: 0,
    redFlags: [],
    reasons: [],
    title: 'À surveiller à la maison',
    summary:
      'Rien d’inquiétant dans vos réponses pour l’instant. Reposez-vous et surveillez l’évolution.',
    advice: [
      ...advice,
      'Réévaluez dans 48 h si les symptômes persistent.',
      'Revenez sur l’évaluation si un signe d’alerte apparaît.',
    ],
    maladie,
  };
}

export function answerLabel(questionId: string, value: string): string {
  const allQuestions = [...PRE_QUESTIONS, questionMaladie];
  const question = allQuestions.find((q) => q.id === questionId);
  const option = question?.options.find((o) => o.value === value);
  return option?.label ?? value;
}