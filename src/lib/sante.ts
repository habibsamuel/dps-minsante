// src/lib/sante.ts

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type CategorieSlug =
  | 'education'
  | 'prevention'
  | 'maladies'
  | 'vivre-avec'
  | 'sante-femme'
  | 'sante-enfant';

export type Categorie = {
  slug: CategorieSlug;
  label: string;
  description: string;
  color: string;
};

export type Auteur = {
  id: string;
  nom: string;
  photo: string;
  role: string;
  specialite: string;
  numeroOrdre?: string;
};

export type Commentaire = {
  id: string;
  auteur: string;
  photo: string;
  texte: string;
  date: string;
  likes: number;
};

export type Article = {
  key: string;
  slug: string;
  categorie: CategorieSlug;
  cover: string;
  titre: string;
  extrait: string;
  corps: string[];
  auteurId: string;
  publishedAt: string;
  updatedAt?: string;
  relecteurId?: string;
  relectureAt?: string;
  vues: number;
  likes: number;
  commentaires: Commentaire[];
  estFichePathologie?: boolean;
};

/* ------------------------------------------------------------------ */
/*  Catégories                                                         */
/* ------------------------------------------------------------------ */

export const CATEGORIES: Categorie[] = [
  {
    slug: 'education',
    label: 'Éducation',
    description: 'Comprendre son corps et sa santé',
    color: '#1F6F5C',
  },
  {
    slug: 'prevention',
    label: 'Prévention',
    description: 'Les gestes qui protègent',
    color: '#2E8B72',
  },
  {
    slug: 'maladies',
    label: 'Maladies',
    description: 'Fiches pathologies courantes',
    color: '#C0392B',
  },
  {
    slug: 'vivre-avec',
    label: 'Vivre avec',
    description: 'Maladies chroniques au quotidien',
    color: '#8E6E3C',
  },
  {
    slug: 'sante-femme',
    label: 'Santé de la femme',
    description: 'Grossesse, maternité, cycle',
    color: '#B5657E',
  },
  {
    slug: 'sante-enfant',
    label: 'Santé de l’enfant',
    description: 'Croissance, vaccins, soins',
    color: '#3A7CA5',
  },
];

export const CATEGORIE_BY_SLUG: Record<CategorieSlug, Categorie> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c]),
) as Record<CategorieSlug, Categorie>;

/* ------------------------------------------------------------------ */
/*  Auteurs                                                            */
/* ------------------------------------------------------------------ */

export const AUTEURS: Auteur[] = [
  {
    id: 'amina',
    nom: 'Dr Amina Ngo Bell',
    photo:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=70',
    role: 'Médecin généraliste',
    specialite: 'Médecine générale',
    numeroOrdre: 'CM-1234',
  },
  {
    id: 'estelle',
    nom: 'Dr Estelle Mballa',
    photo:
      'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=200&q=70',
    role: 'Gynécologue-obstétricienne',
    specialite: 'Gynécologie',
    numeroOrdre: 'CM-2345',
  },
  {
    id: 'carnel',
    nom: 'Carnel Tchoumi',
    photo:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=70',
    role: 'Chargé de prévention',
    specialite: 'Santé publique',
  },
  {
    id: 'dorinal',
    nom: 'Dorinal Kamdem',
    photo:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=70',
    role: 'Ingénieur santé publique',
    specialite: 'Santé publique',
  },
  {
    id: 'nadege',
    nom: 'Nadège Fotso',
    photo:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=70',
    role: 'Nutritionniste',
    specialite: 'Nutrition',
  },
  {
    id: 'paul',
    nom: 'Dr Paul Essomba',
    photo:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=70',
    role: 'Cardiologue',
    specialite: 'Cardiologie',
    numeroOrdre: 'CM-3456',
  },
];

export const AUTEUR_BY_ID: Record<string, Auteur> = Object.fromEntries(
  AUTEURS.map((a) => [a.id, a]),
);

/* ------------------------------------------------------------------ */
/*  Articles                                                           */
/* ------------------------------------------------------------------ */

export const ARTICLES: Article[] = [
  /* ---------- Maladies (fiches pathologies) ---------- */
  {
    key: 'palu',
    slug: 'comprendre-le-paludisme',
    categorie: 'maladies',
    cover:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=70',
    titre: 'Comprendre le paludisme',
    extrait:
      'Le paludisme se transmet par la piqûre d’un moustique infecté. Les signes qui doivent alerter et les gestes qui protègent.',
    corps: [
      'Le paludisme est causé par un parasite transmis par la piqûre d’un moustique femelle du genre Anophèle, principalement entre le crépuscule et l’aube.',
      'Les premiers signes ressemblent à une grippe : fièvre, frissons, maux de tête, douleurs musculaires. Chez l’enfant, une fièvre mal supportée ou des vomissements répétés doivent faire consulter sans attendre.',
      'La prévention repose sur la moustiquaire imprégnée d’insecticide, les répulsifs, et l’élimination des eaux stagnantes autour de la maison.',
    ],
    auteurId: 'amina',
    publishedAt: '2026-11-28',
    updatedAt: '2026-12-01',
    relecteurId: 'paul',
    relectureAt: '2026-12-01',
    vues: 1842,
    likes: 247,
    commentaires: [
      {
        id: 'c1',
        auteur: 'Fatou B.',
        photo:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=70',
        texte:
          'Merci docteur, très clair. J’ai appris qu’il fallait consulter dès les premiers frissons.',
        date: '2026-11-29',
        likes: 12,
      },
    ],
    estFichePathologie: true,
  },
  {
    key: 'tension',
    slug: 'surveiller-sa-tension',
    categorie: 'vivre-avec',
    cover:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70',
    titre: 'Surveiller sa tension artérielle',
    extrait:
      'L’hypertension avance souvent sans bruit. Comment la dépister et les habitudes qui aident à la contrôler.',
    corps: [
      'L’hypertension artérielle donne rarement des signes au début. C’est pourquoi la seule façon de la repérer est de faire mesurer sa tension régulièrement.',
      'Une tension élevée sur plusieurs mesures doit être confirmée par un professionnel de santé, qui décidera du suivi et du traitement.',
      'Réduire le sel, bouger au moins 30 minutes par jour, éviter le tabac et limiter l’alcool aident à protéger le cœur et les artères.',
    ],
    auteurId: 'paul',
    publishedAt: '2026-11-02',
    vues: 640,
    likes: 74,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: 'diabete',
    slug: 'comprendre-le-diabete',
    categorie: 'vivre-avec',
    cover:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70',
    titre: 'Comprendre le diabète',
    extrait:
      'Le diabète est une maladie silencieuse. Dépistage, alimentation, activité physique : les repères pour vivre avec.',
    corps: [
      'Le diabète se caractérise par un excès de sucre dans le sang. Il peut rester silencieux pendant des années, d’où l’importance d’un dépistage régulier après 40 ans ou en cas d’antécédents familiaux.',
      'Une alimentation pauvre en sucres rapides, une activité physique régulière et un suivi médical permettent de limiter les complications.',
      'Ne stoppe jamais un traitement sans avis médical. Une glycémie mal contrôlée peut endommager les reins, les yeux et le cœur.',
    ],
    auteurId: 'paul',
    publishedAt: '2026-10-28',
    vues: 520,
    likes: 61,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: 'vih',
    slug: 'comprendre-le-vih',
    categorie: 'maladies',
    cover:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70',
    titre: 'Comprendre le VIH',
    extrait:
      'Le VIH se dépiste par une prise de sang. Traité tôt, il permet de vivre normalement. Les bases.',
    corps: [
      'Le VIH se transmet par les rapports non protégés, le sang, ou de la mère à l’enfant. Il ne se transmet pas par les poignées de main, les moustiques ou les toilettes.',
      'Le dépistage est gratuit et confidentiel dans de nombreux centres. Un traitement précoce permet de vivre longtemps en bonne santé.',
      'La prévention repose sur le préservatif, la PrEP pour les personnes à risque, et le traitement des personnes séropositives.',
    ],
    auteurId: 'amina',
    publishedAt: '2026-10-10',
    vues: 290,
    likes: 35,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: 'anemie',
    slug: 'l-anemie',
    categorie: 'maladies',
    cover:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70',
    titre: 'L’anémie',
    extrait:
      'La fatigue, la pâleur, l’essoufflement peuvent signaler une anémie. Faire un bilan.',
    corps: [
      'L’anémie est une baisse du taux d’hémoglobine. Elle se manifeste par de la fatigue, une pâleur, un essoufflement.',
      'Les causes courantes : carence en fer, paludisme, alimentation déséquilibrée.',
      'Une alimentation riche en fer (viande, légumineuses, légumes verts) et un suivi médical permettent de corriger l’anémie.',
    ],
    auteurId: 'amina',
    publishedAt: '2026-09-25',
    vues: 190,
    likes: 21,
    commentaires: [],
    estFichePathologie: true,
  },

  /* ---------- Santé de la femme ---------- */
  {
    key: 'maternite',
    slug: 'suivi-de-grossesse',
    categorie: 'sante-femme',
    cover:
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70',
    titre: 'Le suivi de grossesse',
    extrait:
      'Une grossesse se suit dès le premier mois. Voici les rendez-vous à ne pas manquer et les signes qui inquiètent.',
    corps: [
      'La première consultation prénatale doit avoir lieu avant la fin du troisième mois. Elle permet de confirmer la grossesse, de faire un bilan et de prévoir le suivi.',
      'Au Cameroun, le calendrier recommande au moins quatre consultations prénatales.',
      'Prépare ton accouchement : choisis une formation sanitaire, prévois un transport.',
    ],
    auteurId: 'estelle',
    publishedAt: '2026-11-24',
    vues: 1240,
    likes: 189,
    commentaires: [],
  },

  /* ---------- Prévention ---------- */
  {
    key: 'lavage',
    slug: 'lavage-des-mains',
    categorie: 'prevention',
    cover:
      'https://images.unsplash.com/photo-1607000975509-9e1e57f34b3e?auto=format&fit=crop&w=1200&q=70',
    titre: 'Le lavage des mains',
    extrait:
      'Un geste simple qui prévient la diarrhée, le choléra, la grippe. Savez-vous vraiment le faire ?',
    corps: [
      'Lave-toi les mains à l’eau et au savon pendant au moins 20 secondes : paumes, dos des mains, entre les doigts, ongles, poignets.',
      'Les moments clés : avant de manger, avant de cuisiner, après les toilettes, en rentrant à la maison.',
      'En l’absence d’eau, utilise une solution hydroalcoolique.',
    ],
    auteurId: 'carnel',
    publishedAt: '2026-11-20',
    vues: 3120,
    likes: 412,
    commentaires: [],
  },
  {
    key: 'eau',
    slug: 'boire-une-eau-potable',
    categorie: 'prevention',
    cover:
      'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=1200&q=70',
    titre: 'Boire une eau potable',
    extrait:
      'L’eau non traitée est une cause majeure de maladies. Comment la rendre propre à la consommation.',
    corps: [
      'L’eau des puits ou des rivières doit être traitée avant consommation. Bouillir pendant une minute suffit.',
      'Le traitement par chloration ou le filtre céramique sont aussi efficaces.',
      'Conserve l’eau traitée dans un récipient propre et couvert.',
    ],
    auteurId: 'dorinal',
    publishedAt: '2026-11-15',
    vues: 890,
    likes: 96,
    commentaires: [],
  },
  {
    key: 'hygiene',
    slug: 'hygiene-au-quotidien',
    categorie: 'prevention',
    cover:
      'https://images.unsplash.com/photo-1607000975509-9e1e57f34b3e?auto=format&fit=crop&w=1200&q=70',
    titre: 'Les bons gestes d’hygiène au quotidien',
    extrait:
      'Se laver, se brosser les dents, laver les aliments : les habitudes simples qui évitent beaucoup de maladies.',
    corps: [
      'Se laver les mains plusieurs fois par jour, se brosser les dents matin et soir, laver les fruits et légumes avant de les manger.',
      'Nettoyer régulièrement la maison, aérer les pièces, laver le linge de lit à haute température.',
      'Ces gestes simples réduisent la transmission des infections et la fréquence des maladies.',
    ],
    auteurId: 'carnel',
    publishedAt: '2026-10-05',
    vues: 260,
    likes: 30,
    commentaires: [],
  },

  /* ---------- Santé de l'enfant ---------- */
  {
    key: 'vaccination',
    slug: 'vacciner-son-enfant',
    categorie: 'sante-enfant',
    cover:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70',
    titre: 'Vacciner son enfant à temps',
    extrait:
      'Les vaccins protègent votre enfant contre des maladies graves. Pourquoi respecter le calendrier vaccinal.',
    corps: [
      'Les vaccins préparent le corps à se défendre contre des maladies comme la rougeole, la poliomyélite ou la coqueluche, avant qu’il ne les rencontre.',
      'Le carnet de santé de l’enfant indique les dates des prochaines doses. Si un rendez-vous est manqué, rends-toi au centre de santé le plus proche : il est presque toujours possible de rattraper le retard.',
      'Après une injection, une légère fièvre ou une douleur au point de piqûre sont fréquentes. Si les signes durent ou t’inquiètent, consulte.',
    ],
    auteurId: 'amina',
    publishedAt: '2026-11-06',
    vues: 1480,
    likes: 201,
    commentaires: [],
  },
  {
    key: 'diarrhee',
    slug: 'diarrhee-chez-l-enfant',
    categorie: 'sante-enfant',
    cover:
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70',
    titre: 'La diarrhée chez l’enfant',
    extrait:
      'La diarrhée est fréquente chez l’enfant. La réhydratation est le geste qui sauve. Quand consulter.',
    corps: [
      'La diarrhée est souvent causée par une infection. Le risque principal est la déshydratation, surtout chez le nourrisson.',
      'Donne à boire souvent de l’eau propre et des sels de réhydratation orale (SRO). Continue à nourrir l’enfant : riz, banane, bouillie.',
      'Consulte rapidement si l’enfant refuse de boire, a les yeux creux, urine peu, ou si la diarrhée dure plus de 3 jours.',
    ],
    auteurId: 'amina',
    publishedAt: '2026-10-22',
    vues: 410,
    likes: 48,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: 'fievre-enfant',
    slug: 'fievre-chez-l-enfant',
    categorie: 'sante-enfant',
    cover:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=70',
    titre: 'La fièvre chez l’enfant',
    extrait:
      'Une fièvre n’est pas toujours grave, mais certains signes doivent faire consulter sans attendre.',
    corps: [
      'La fièvre est une réaction normale de défense. Chez l’enfant, elle est fréquente et souvent bénigne.',
      'Mesure la température, donne à boire, découvre l’enfant. Ne donne pas de médicament sans avis si l’enfant est très jeune.',
      'Consulte en urgence si l’enfant a moins de 3 mois, fait des convulsions, est très somnolent, ou refuse de boire.',
    ],
    auteurId: 'amina',
    publishedAt: '2026-10-18',
    vues: 380,
    likes: 42,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: 'faible-poids',
    slug: 'faible-poids-de-naissance',
    categorie: 'sante-enfant',
    cover:
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70',
    titre: 'Le faible poids de naissance',
    extrait:
      'Un bébé de faible poids doit être suivi de près. Les signes qui doivent alerter.',
    corps: [
      'Un poids de naissance inférieur à 2,5 kg nécessite une surveillance particulière.',
      'L’allaitement maternel fréquent, le peau à peau et une bonne hygiène sont essentiels.',
      'Consulte rapidement si le bébé boit mal, a froid, ou s’il ne prend pas de poids.',
    ],
    auteurId: 'estelle',
    publishedAt: '2026-10-01',
    vues: 210,
    likes: 24,
    commentaires: [],
    estFichePathologie: true,
  },

  /* ---------- Éducation ---------- */
  {
    key: 'nutrition',
    slug: 'bien-manger-au-quotidien',
    categorie: 'education',
    cover:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=70',
    titre: 'Bien manger au quotidien',
    extrait:
      'Une alimentation variée protège le corps à tout âge. Les repères simples pour composer ses repas avec des produits locaux.',
    corps: [
      'Une assiette équilibrée associe des céréales ou tubercules (riz, maïs, manioc, plantain), des légumes, des protéines (poisson, œufs, haricots, arachides) et des fruits.',
      'Varie les couleurs : feuilles vertes, carottes, tomates, papayes. Chaque couleur apporte des vitamines différentes.',
      'Limite le sel, le sucre et les fritures répétées. Bois de l’eau plutôt que des boissons sucrées.',
    ],
    auteurId: 'nadege',
    publishedAt: '2026-11-10',
    vues: 760,
    likes: 83,
    commentaires: [],
  },
  {
    key: 'sante-mentale',
    slug: 'prendre-soin-de-sa-sante-mentale',
    categorie: 'education',
    cover:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=70',
    titre: 'Prendre soin de sa santé mentale',
    extrait:
      'Le stress, l’anxiété, la tristesse persistante ne sont pas une fatalité. Parler, consulter, se faire aider.',
    corps: [
      'La santé mentale fait partie de la santé. Le stress prolongé, l’anxiété ou une tristesse qui dure plusieurs semaines méritent une attention particulière.',
      'Parler à quelqu’un de confiance est un premier pas. Un professionnel (médecin, psychologue) peut aider à trouver les ressources adaptées.',
      'En cas d’idées noires ou de danger, il faut consulter immédiatement. Ne reste pas seul(e).',
    ],
    auteurId: 'estelle',
    publishedAt: '2026-10-15',
    vues: 320,
    likes: 39,
    commentaires: [],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function tempsLecture(a: Article): number {
  const mots = [a.titre, a.extrait, ...a.corps].join(' ').split(/\s+/).length;
  return Math.max(1, Math.ceil(mots / 200));
}

export function articlesParCategorie(
  categorie: CategorieSlug | 'tous',
): Article[] {
  if (categorie === 'tous') return ARTICLES;
  return ARTICLES.filter((a) => a.categorie === categorie);
}

export function articlesRecents(n: number): Article[] {
  return [...ARTICLES]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, n);
}

export function compteParCategorie(slug: CategorieSlug | 'tous'): number {
  if (slug === 'tous') return ARTICLES.length;
  return ARTICLES.filter((a) => a.categorie === slug).length;
}