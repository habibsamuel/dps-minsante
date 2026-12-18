/**
 * Moteur d’orientation (pré-consultation).
 * Principe : on demande d’abord le profil (âge, sexe, langue, confort),
 * puis une thématique, puis 3 questions propres à la catégorie.
 * Le résultat propose une orientation (médecin, communauté, surveillance, urgence)
 * sans poser de diagnostic.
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
/*  Catégories                                                         */
/* ------------------------------------------------------------------ */

export type CategorieId =
  | 'paludisme'
  | 'respiratoire'
  | 'digestif'
  | 'douleurs'
  | 'grossesse'
  | 'enfant'
  | 'chronique'
  | 'autre';

export type Categorie = {
  id: CategorieId;
  label: string;
  description: string;
  icon: string;
  questions: Question[];
};

const CATEGORIES: Categorie[] = [
  {
    id: 'paludisme',
    label: 'Paludisme / fièvre',
    description: 'Fièvre, frissons, maux de tête',
    icon: 'bug-outline',
    questions: [
      {
        id: 'palu_fievre',
        title: 'Avez-vous de la fièvre en ce moment ?',
        type: 'single',
        options: [
          { value: 'oui', label: 'Oui' },
          { value: 'non', label: 'Non' },
          { value: 'sais_pas', label: 'Je ne sais pas' },
        ],
      },
      {
        id: 'palu_fievre_duree',
        title: 'Depuis combien de temps avez-vous de la fièvre ?',
        type: 'single',
        options: [
          { value: 'moins24', label: "Moins d'un jour" },
          { value: '2_3j', label: '2 à 3 jours' },
          { value: 'plus3j', label: 'Plus de 3 jours' },
        ],
      },
      {
        id: 'palu_signes',
        title: 'Avez-vous un de ces signes ?',
        hint: 'Vous pouvez en choisir plusieurs, ou aucun.',
        type: 'multi',
        optional: true,
        options: [
          { value: 'frissons', label: 'Frissons' },
          { value: 'tete', label: 'Maux de tête' },
          { value: 'courbatures', label: 'Courbatures' },
          { value: 'nausees', label: 'Nausées ou vomissements' },
        ],
      },
    ],
  },
  {
    id: 'respiratoire',
    label: 'Toux / respiration',
    description: 'Toux, rhume, gorge, essoufflement',
    icon: 'cloud-outline',
    questions: [
      {
        id: 'resp_toux',
        title: 'Avez-vous une toux ?',
        type: 'single',
        options: [
          { value: 'seche', label: 'Toux sèche' },
          { value: 'grasse', label: 'Toux grasse' },
          { value: 'non', label: 'Pas de toux' },
        ],
      },
      {
        id: 'resp_duree',
        title: 'Depuis combien de temps ?',
        type: 'single',
        options: [
          { value: 'moins3j', label: 'Moins de 3 jours' },
          { value: '3_7j', label: '3 à 7 jours' },
          { value: 'plus7j', label: 'Plus d’une semaine' },
        ],
      },
      {
        id: 'resp_alerte',
        title: 'Avez-vous un de ces signes ?',
        type: 'multi',
        optional: true,
        options: [
          { value: 'essoufflement', label: 'Essoufflement inhabituel' },
          { value: 'thorax', label: 'Douleur dans la poitrine' },
          { value: 'fievre', label: 'Fièvre associée' },
          { value: 'sang', label: 'Crachats de sang' },
        ],
      },
    ],
  },
  {
    id: 'digestif',
    label: 'Diarrhée / vomissements',
    description: 'Selles liquides, vomissements, maux de ventre',
    icon: 'water-outline',
    questions: [
      {
        id: 'dig_symptome',
        title: 'Quel est le symptôme principal ?',
        type: 'single',
        options: [
          { value: 'diarrhee', label: 'Diarrhée' },
          { value: 'vomissements', label: 'Vomissements' },
          { value: 'les_deux', label: 'Les deux' },
        ],
      },
      {
        id: 'dig_duree',
        title: 'Depuis combien de temps ?',
        type: 'single',
        options: [
          { value: 'moins24', label: "Moins d'un jour" },
          { value: '2_3j', label: '2 à 3 jours' },
          { value: 'plus3j', label: 'Plus de 3 jours' },
        ],
      },
      {
        id: 'dig_alerte',
        title: 'Avez-vous un de ces signes ?',
        type: 'multi',
        optional: true,
        options: [
          { value: 'boire', label: 'Impossible de boire' },
          { value: 'sang', label: 'Du sang dans les selles' },
          { value: 'yeux_creux', label: 'Yeux creux, bouche sèche' },
          { value: 'fievre', label: 'Fièvre élevée' },
        ],
      },
    ],
  },
  {
    id: 'douleurs',
    label: 'Douleurs',
    description: 'Tête, ventre, poitrine, articulations',
    icon: 'bandage-outline',
    questions: [
      {
        id: 'douleur_zone',
        title: 'Où avez-vous mal ?',
        type: 'single',
        options: [
          { value: 'tete', label: 'Tête' },
          { value: 'ventre', label: 'Ventre' },
          { value: 'thorax', label: 'Poitrine' },
          { value: 'articulations', label: 'Articulations' },
        ],
      },
      {
        id: 'douleur_intensite',
        title: 'La douleur est-elle…',
        type: 'single',
        options: [
          { value: 'leger', label: 'Légère' },
          { value: 'moderee', label: 'Modérée' },
          { value: 'forte', label: 'Forte' },
        ],
      },
      {
        id: 'douleur_duree',
        title: 'Depuis combien de temps ?',
        type: 'single',
        options: [
          { value: 'moins24', label: "Moins d'un jour" },
          { value: '2_3j', label: '2 à 3 jours' },
          { value: 'plus3j', label: 'Plus de 3 jours' },
        ],
      },
    ],
  },
  {
    id: 'grossesse',
    label: 'Grossesse',
    description: 'Suivi, nausées, signes inhabituels',
    icon: 'heart-outline',
    questions: [
      {
        id: 'grossesse_terme',
        title: 'À quel stade de votre grossesse êtes-vous ?',
        type: 'single',
        options: [
          { value: '1er', label: '1er trimestre (0–3 mois)' },
          { value: '2e', label: '2e trimestre (4–6 mois)' },
          { value: '3e', label: '3e trimestre (7–9 mois)' },
        ],
      },
      {
        id: 'grossesse_signes',
        title: 'Avez-vous un de ces signes ?',
        type: 'multi',
        optional: true,
        options: [
          { value: 'saignement', label: 'Saignement' },
          { value: 'douleurs', label: 'Douleurs fortes au ventre' },
          { value: 'fievre', label: 'Fièvre' },
          { value: 'maux_tete', label: 'Maux de tête importants' },
        ],
      },
      {
        id: 'grossesse_suivi',
        title: 'Avez-vous un suivi de grossesse ?',
        type: 'single',
        options: [
          { value: 'oui', label: 'Oui, je consulte régulièrement' },
          { value: 'non', label: 'Non, pas encore' },
        ],
      },
    ],
  },
  {
    id: 'enfant',
    label: 'Enfant',
    description: 'Fièvre, diarrhée, toux, vaccination',
    icon: 'happy-outline',
    questions: [
      {
        id: 'enfant_age',
        title: 'Quel âge a l’enfant ?',
        type: 'single',
        options: [
          { value: 'moins3mois', label: 'Moins de 3 mois' },
          { value: '3_24mois', label: '3 à 24 mois' },
          { value: '2_5ans', label: '2 à 5 ans' },
          { value: 'plus5ans', label: 'Plus de 5 ans' },
        ],
      },
      {
        id: 'enfant_symptome',
        title: 'Quel est le problème principal ?',
        type: 'single',
        options: [
          { value: 'fievre', label: 'Fièvre' },
          { value: 'diarrhee', label: 'Diarrhée ou vomissements' },
          { value: 'toux', label: 'Toux ou difficulté à respirer' },
          { value: 'autre', label: 'Autre chose' },
        ],
      },
      {
        id: 'enfant_alerte',
        title: 'Avez-vous un de ces signes ?',
        type: 'multi',
        optional: true,
        options: [
          { value: 'boire', label: 'Refuse de boire' },
          { value: 'somnolence', label: 'Très somnolent' },
          { value: 'convulsions', label: 'Convulsions' },
          { value: 'respirer', label: 'Difficulté à respirer' },
        ],
      },
    ],
  },
  {
    id: 'chronique',
    label: 'Maladie chronique',
    description: 'Diabète, hypertension, asthme',
    icon: 'pulse-outline',
    questions: [
      {
        id: 'chronique_type',
        title: 'Quelle maladie chronique ?',
        type: 'single',
        options: [
          { value: 'diabete', label: 'Diabète' },
          { value: 'hypertension', label: 'Hypertension' },
          { value: 'asthme', label: 'Asthme' },
          { value: 'autre', label: 'Autre' },
        ],
      },
      {
        id: 'chronique_controle',
        title: 'Votre maladie est-elle contrôlée ?',
        type: 'single',
        options: [
          { value: 'oui', label: 'Oui, bien contrôlée' },
          { value: 'non', label: 'Non, pas bien contrôlée' },
          { value: 'sais_pas', label: 'Je ne sais pas' },
        ],
      },
      {
        id: 'chronique_signes',
        title: 'Avez-vous un signe inhabituel ?',
        type: 'multi',
        optional: true,
        options: [
          { value: 'malaise', label: 'Malaise général' },
          { value: 'essoufflement', label: 'Essoufflement' },
          { value: 'douleurs', label: 'Douleurs dans la poitrine' },
          { value: 'oedemes', label: 'Jambes gonflées' },
        ],
      },
    ],
  },
  {
    id: 'autre',
    label: 'Autre',
    description: 'Un autre sujet de santé',
    icon: 'help-circle-outline',
    questions: [
      {
        id: 'autre_sujet',
        title: 'Que souhaitez-vous aborder ?',
        type: 'single',
        options: [
          { value: 'peau', label: 'Peau' },
          { value: 'fatigue', label: 'Fatigue' },
          { value: 'sommeil', label: 'Sommeil' },
          { value: 'stress', label: 'Stress ou moral' },
          { value: 'autre', label: 'Autre chose' },
        ],
      },
      {
        id: 'autre_duree',
        title: 'Depuis combien de temps ?',
        type: 'single',
        options: [
          { value: 'moins1sem', label: 'Moins d’une semaine' },
          { value: 'plus1sem', label: 'Plus d’une semaine' },
        ],
      },
      {
        id: 'autre_intensite',
        title: 'Est-ce que cela gêne votre quotidien ?',
        type: 'single',
        options: [
          { value: 'leger', label: 'Légèrement' },
          { value: 'modere', label: 'Modérément' },
          { value: 'fort', label: 'Fortement' },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Questions préalables (profil)                                      */
/* ------------------------------------------------------------------ */

export const PRE_QUESTIONS: Question[] = [
  {
    id: 'pre_age',
    title: 'Quelle est votre tranche d’âge ?',
    hint: 'Cela nous aide à adapter les conseils.',
    type: 'single',
    options: [
      { value: 'moins5', label: 'Moins de 5 ans' },
      { value: '5_17', label: '5 à 17 ans' },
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
    id: 'pre_confort',
    title: 'Êtes-vous à l’aise avec le français ou l’anglais ?',
    hint: 'Nous adaptons les explications en conséquence.',
    type: 'single',
    options: [
      { value: 'tres', label: 'Très à l’aise' },
      { value: 'un_peu', label: 'Un peu' },
      { value: 'pas', label: 'Pas du tout' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Parcours                                                           */
/* ------------------------------------------------------------------ */

export const CATEGORIES_LIST: Categorie[] = CATEGORIES;

export function categorieById(id: CategorieId): Categorie | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export const questionCategorie: Question = {
  id: 'categorie',
  title: 'Quel est le sujet de votre évaluation ?',
  hint: 'Choisissez la thématique qui correspond le mieux à votre situation.',
  type: 'single',
  options: CATEGORIES.map((c) => ({
    value: c.id,
    label: c.label,
    sub: c.description,
  })),
};

export function questionsForCategorie(id: CategorieId): Question[] {
  const c = categorieById(id);
  return c ? c.questions : [];
}

/**
 * Export de compatibilité (pour index.tsx qui affiche `questions.length`).
 */
export const questions: Question[] = [
  ...PRE_QUESTIONS,
  questionCategorie,
  ...CATEGORIES[0].questions,
];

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
  categorie: CategorieId;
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
  const categorie = (
    typeof answers.categorie === 'string' ? answers.categorie : 'autre'
  ) as CategorieId;

  const cat = categorieById(categorie) ?? CATEGORIES[CATEGORIES.length - 1];

  // 1. Red flags
  const redFlags: string[] = [];
  for (const q of cat.questions) {
    const val = answers[q.id];
    const values = Array.isArray(val) ? val : val ? [val] : [];
    for (const v of values) {
      if (v in RED_FLAGS && !redFlags.includes(RED_FLAGS[v])) {
        redFlags.push(RED_FLAGS[v]);
      }
    }
  }

  // 2. Score simple
  let score = 0;
  for (const q of cat.questions) {
    const val = answers[q.id];
    const values = Array.isArray(val) ? val : val ? [val] : [];
    for (const v of values) {
      if (
        v === 'forte' ||
        v === 'plus3j' ||
        v === 'plus1sem' ||
        v === 'fort' ||
        v === 'plus7j'
      ) {
        score += 2;
      } else if (
        v === 'moderee' ||
        v === '2_3j' ||
        v === '3_7j' ||
        v === 'modere'
      ) {
        score += 1;
      }
    }
  }

  const reasons: string[] = [];

  if (categorie === 'paludisme' && answers.palu_fievre_duree === 'plus3j') {
    reasons.push('Fièvre qui dure depuis plus de 3 jours');
  }
  if (categorie === 'respiratoire' && answers.resp_duree === 'plus7j') {
    reasons.push('Toux qui dure depuis plus d’une semaine');
  }
  if (categorie === 'digestif' && answers.dig_duree === 'plus3j') {
    reasons.push('Diarrhée ou vomissements depuis plus de 3 jours');
  }
  if (categorie === 'grossesse' && answers.grossesse_suivi === 'non') {
    reasons.push('Pas encore de suivi de grossesse');
  }
  if (categorie === 'enfant' && answers.enfant_age === 'moins3mois') {
    reasons.push('Enfant de moins de 3 mois');
  }
  if (categorie === 'chronique' && answers.chronique_controle === 'non') {
    reasons.push('Maladie chronique non contrôlée');
  }

  const advice: string[] = [];

  if (redFlags.length > 0) {
    return {
      level: 'urgence',
      score,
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
      categorie,
    };
  }

  if (score >= 2 || reasons.length > 0) {
    return {
      level: 'consultation',
      score,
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
      categorie,
    };
  }

  if (categorie === 'paludisme') {
    advice.push('Hydratez-vous régulièrement, même sans soif.');
    advice.push('Dormez sous une moustiquaire imprégnée.');
  } else if (categorie === 'respiratoire') {
    advice.push('Buvez des boissons tièdes, évitez la fumée et la poussière.');
    advice.push('Aérez la pièce et dormez la tête un peu surélevée.');
  } else if (categorie === 'digestif') {
    advice.push('Réhydratez-vous : eau et sels de réhydratation orale (SRO) si disponibles.');
    advice.push('Mangez riz, banane, bouillie. Évitez le lait et le gras.');
  } else if (categorie === 'grossesse') {
    advice.push('Prenez rendez-vous pour une consultation prénatale.');
    advice.push('Évitez l’automédication pendant la grossesse.');
  } else if (categorie === 'enfant') {
    advice.push('Surveillez la température et l’hydratation de l’enfant.');
    advice.push('Consultez rapidement si l’enfant refuse de boire ou est très somnolent.');
  } else if (categorie === 'chronique') {
    advice.push('Continuez votre traitement si vous en avez un.');
    advice.push('Notez vos mesures (glycémie, tension) et parlez-en à votre médecin.');
  } else {
    advice.push('Reposez-vous et surveillez l’évolution.');
    advice.push('Notez ce qui a changé et depuis quand.');
  }

  return {
    level: 'surveillance',
    score,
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
    categorie,
  };
}

export function answerLabel(questionId: string, value: string): string {
  const allQuestions = [
    ...PRE_QUESTIONS,
    questionCategorie,
    ...CATEGORIES.flatMap((c) => c.questions),
  ];
  const question = allQuestions.find((q) => q.id === questionId);
  const option = question?.options.find((o) => o.value === value);
  return option?.label ?? value;
}