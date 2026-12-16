import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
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

type CategorieSlug =
  | "education"
  | "prevention"
  | "maladies"
  | "vivre-avec"
  | "sante-femme"
  | "sante-enfant";

type Filtre = "tous" | CategorieSlug;

type Commentaire = {
  id: string;
  auteur: string;
  photo: string;
  texte: string;
  date: string;
  likes: number;
};

type Auteur = {
  id: string;
  nom: string;
  photo: string;
  role: string;
  specialite: string;
  numeroOrdre?: string;
};

type Article = {
  key: string;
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

const CATEGORIES: { slug: CategorieSlug; label: string; color: string }[] = [
  { slug: "education", label: "Éducation", color: "#1F6F5C" },
  { slug: "prevention", label: "Prévention", color: "#2E8B72" },
  { slug: "maladies", label: "Maladies", color: "#C0392B" },
  { slug: "vivre-avec", label: "Vivre avec", color: "#8E6E3C" },
  { slug: "sante-femme", label: "Santé de la femme", color: "#B5657E" },
  { slug: "sante-enfant", label: "Santé de l’enfant", color: "#3A7CA5" },
];

const CATEGORIE_BY_SLUG: Record<
  CategorieSlug,
  { slug: CategorieSlug; label: string; color: string }
> = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c])) as Record<
  CategorieSlug,
  { slug: CategorieSlug; label: string; color: string }
>;

/* ------------------------------------------------------------------ */
/*  Auteurs                                                            */
/* ------------------------------------------------------------------ */

const AUTEURS: Auteur[] = [
  {
    id: "amina",
    nom: "Dr Amina Ngo Bell",
    photo:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=70",
    role: "Médecin généraliste",
    specialite: "Médecine générale",
    numeroOrdre: "CM-1234",
  },
  {
    id: "estelle",
    nom: "Dr Estelle Mballa",
    photo:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=200&q=70",
    role: "Gynécologue-obstétricienne",
    specialite: "Gynécologie",
    numeroOrdre: "CM-2345",
  },
  {
    id: "carnel",
    nom: "Carnel Tchoumi",
    photo:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=70",
    role: "Chargé de prévention",
    specialite: "Santé publique",
  },
  {
    id: "dorinal",
    nom: "Dorinal Kamdem",
    photo:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=70",
    role: "Ingénieur santé publique",
    specialite: "Santé publique",
  },
  {
    id: "nadege",
    nom: "Nadège Fotso",
    photo:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=70",
    role: "Nutritionniste",
    specialite: "Nutrition",
  },
  {
    id: "paul",
    nom: "Dr Paul Essomba",
    photo:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=70",
    role: "Cardiologue",
    specialite: "Cardiologie",
    numeroOrdre: "CM-3456",
  },
];

const AUTEUR_BY_ID: Record<string, Auteur> = Object.fromEntries(
  AUTEURS.map((a) => [a.id, a]),
);

/* ------------------------------------------------------------------ */
/*  Articles                                                           */
/* ------------------------------------------------------------------ */

const ARTICLES: Article[] = [
  {
    key: "palu",
    categorie: "maladies",
    cover:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=70",
    titre: "Comprendre le paludisme",
    extrait:
      "Le paludisme se transmet par la piqûre d’un moustique infecté. Les signes qui doivent alerter et les gestes qui protègent.",
    corps: [
      "Le paludisme est causé par un parasite transmis par la piqûre d’un moustique femelle du genre Anophèle, principalement entre le crépuscule et l’aube.",
      "Les premiers signes ressemblent à une grippe : fièvre, frissons, maux de tête, douleurs musculaires. Chez l’enfant, une fièvre mal supportée ou des vomissements répétés doivent faire consulter sans attendre.",
      "La prévention repose sur la moustiquaire imprégnée d’insecticide, les répulsifs, et l’élimination des eaux stagnantes autour de la maison.",
    ],
    auteurId: "amina",
    publishedAt: "2026-11-28",
    updatedAt: "2026-12-01",
    relecteurId: "paul",
    relectureAt: "2026-12-01",
    vues: 1842,
    likes: 247,
    commentaires: [
      {
        id: "c1",
        auteur: "Fatou B.",
        photo:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=70",
        texte:
          "Merci docteur, très clair. J’ai appris qu’il fallait consulter dès les premiers frissons.",
        date: "2026-11-29",
        likes: 12,
      },
      {
        id: "c2",
        auteur: "Serge M.",
        photo:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=70",
        texte:
          "Est-ce que la moustiquaire doit être changée après un certain temps ?",
        date: "2026-11-29",
        likes: 4,
      },
    ],
    estFichePathologie: true,
  },
  {
    key: "tension",
    categorie: "vivre-avec",
    cover:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70",
    titre: "Surveiller sa tension artérielle",
    extrait:
      "L’hypertension avance souvent sans bruit. Comment la dépister et les habitudes qui aident à la contrôler.",
    corps: [
      "L’hypertension artérielle donne rarement des signes au début. C’est pourquoi la seule façon de la repérer est de faire mesurer sa tension régulièrement.",
      "Une tension élevée sur plusieurs mesures doit être confirmée par un professionnel de santé, qui décidera du suivi et du traitement.",
      "Réduire le sel, bouger au moins 30 minutes par jour, éviter le tabac et limiter l’alcool aident à protéger le cœur et les artères.",
    ],
    auteurId: "paul",
    publishedAt: "2026-11-02",
    relecteurId: "amina",
    relectureAt: "2026-11-04",
    vues: 640,
    likes: 74,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: "diabete",
    categorie: "vivre-avec",
    cover:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70",
    titre: "Comprendre le diabète",
    extrait:
      "Le diabète est une maladie silencieuse. Dépistage, alimentation, activité physique : les repères pour vivre avec.",
    corps: [
      "Le diabète se caractérise par un excès de sucre dans le sang. Il peut rester silencieux pendant des années, d’où l’importance d’un dépistage régulier après 40 ans ou en cas d’antécédents familiaux.",
      "Une alimentation pauvre en sucres rapides, une activité physique régulière et un suivi médical permettent de limiter les complications.",
      "Ne stoppe jamais un traitement sans avis médical. Une glycémie mal contrôlée peut endommager les reins, les yeux et le cœur.",
    ],
    auteurId: "paul",
    publishedAt: "2026-10-28",
    vues: 520,
    likes: 61,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: "vih",
    categorie: "maladies",
    cover:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70",
    titre: "Comprendre le VIH",
    extrait:
      "Le VIH se dépiste par une prise de sang. Traité tôt, il permet de vivre normalement. Les bases.",
    corps: [
      "Le VIH se transmet par les rapports non protégés, le sang, ou de la mère à l’enfant. Il ne se transmet pas par les poignées de main, les moustiques ou les toilettes.",
      "Le dépistage est gratuit et confidentiel dans de nombreux centres. Un traitement précoce permet de vivre longtemps en bonne santé.",
      "La prévention repose sur le préservatif, la PrEP pour les personnes à risque, et le traitement des personnes séropositives.",
    ],
    auteurId: "amina",
    publishedAt: "2026-10-10",
    vues: 290,
    likes: 35,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: "anemie",
    categorie: "maladies",
    cover:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=70",
    titre: "L’anémie",
    extrait:
      "La fatigue, la pâleur, l’essoufflement peuvent signaler une anémie. Faire un bilan.",
    corps: [
      "L’anémie est une baisse du taux d’hémoglobine. Elle se manifeste par de la fatigue, une pâleur, un essoufflement.",
      "Les causes courantes : carence en fer, paludisme, alimentation déséquilibrée.",
      "Une alimentation riche en fer (viande, légumineuses, légumes verts) et un suivi médical permettent de corriger l’anémie.",
    ],
    auteurId: "amina",
    publishedAt: "2026-09-25",
    vues: 190,
    likes: 21,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: "maternite",
    categorie: "sante-femme",
    cover:
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70",
    titre: "Le suivi de grossesse",
    extrait:
      "Une grossesse se suit dès le premier mois. Voici les rendez-vous à ne pas manquer et les signes qui inquiètent.",
    corps: [
      "La première consultation prénatale doit avoir lieu avant la fin du troisième mois. Elle permet de confirmer la grossesse, de faire un bilan et de prévoir le suivi.",
      "Au Cameroun, le calendrier recommande au moins quatre consultations prénatales.",
      "Prépare ton accouchement : choisis une formation sanitaire, prévois un transport.",
    ],
    auteurId: "estelle",
    publishedAt: "2026-11-24",
    vues: 1240,
    likes: 189,
    commentaires: [
      {
        id: "c3",
        auteur: "Mireille T.",
        photo:
          "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=70",
        texte:
          "J’aurais aimé savoir tout ça pour ma première grossesse. Partage avec mes sœurs.",
        date: "2026-11-25",
        likes: 8,
      },
    ],
  },
  {
    key: "lavage",
    categorie: "prevention",
    cover:
      "https://images.unsplash.com/photo-1607000975509-9e1e57f34b3e?auto=format&fit=crop&w=1200&q=70",
    titre: "Le lavage des mains",
    extrait:
      "Un geste simple qui prévient la diarrhée, le choléra, la grippe. Savez-vous vraiment le faire ?",
    corps: [
      "Lave-toi les mains à l’eau et au savon pendant au moins 20 secondes : paumes, dos des mains, entre les doigts, ongles, poignets.",
      "Les moments clés : avant de manger, avant de cuisiner, après les toilettes, en rentrant à la maison.",
      "En l’absence d’eau, utilise une solution hydroalcoolique.",
    ],
    auteurId: "carnel",
    publishedAt: "2026-11-20",
    vues: 3120,
    likes: 412,
    commentaires: [],
  },
  {
    key: "eau",
    categorie: "prevention",
    cover:
      "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=1200&q=70",
    titre: "Boire une eau potable",
    extrait:
      "L’eau non traitée est une cause majeure de maladies. Comment la rendre propre à la consommation.",
    corps: [
      "L’eau des puits ou des rivières doit être traitée avant consommation. Bouillir pendant une minute suffit.",
      "Le traitement par chloration ou le filtre céramique sont aussi efficaces.",
      "Conserve l’eau traitée dans un récipient propre et couvert.",
    ],
    auteurId: "dorinal",
    publishedAt: "2026-11-15",
    vues: 890,
    likes: 96,
    commentaires: [],
  },
  {
    key: "hygiene",
    categorie: "prevention",
    cover:
      "https://images.unsplash.com/photo-1607000975509-9e1e57f34b3e?auto=format&fit=crop&w=1200&q=70",
    titre: "Les bons gestes d’hygiène au quotidien",
    extrait:
      "Se laver, se brosser les dents, laver les aliments : les habitudes simples qui évitent beaucoup de maladies.",
    corps: [
      "Se laver les mains plusieurs fois par jour, se brosser les dents matin et soir, laver les fruits et légumes avant de les manger.",
      "Nettoyer régulièrement la maison, aérer les pièces, laver le linge de lit à haute température.",
      "Ces gestes simples réduisent la transmission des infections et la fréquence des maladies.",
    ],
    auteurId: "carnel",
    publishedAt: "2026-10-05",
    vues: 260,
    likes: 30,
    commentaires: [],
  },
  {
    key: "vaccination",
    categorie: "sante-enfant",
    cover:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70",
    titre: "Vacciner son enfant à temps",
    extrait:
      "Les vaccins protègent votre enfant contre des maladies graves. Pourquoi respecter le calendrier vaccinal.",
    corps: [
      "Les vaccins préparent le corps à se défendre contre des maladies comme la rougeole, la poliomyélite ou la coqueluche, avant qu’il ne les rencontre.",
      "Le carnet de santé de l’enfant indique les dates des prochaines doses. Si un rendez-vous est manqué, rends-toi au centre de santé le plus proche : il est presque toujours possible de rattraper le retard.",
      "Après une injection, une légère fièvre ou une douleur au point de piqûre sont fréquentes. Si les signes durent ou t’inquiètent, consulte.",
    ],
    auteurId: "amina",
    publishedAt: "2026-11-06",
    vues: 1480,
    likes: 201,
    commentaires: [],
  },
  {
    key: "diarrhee",
    categorie: "sante-enfant",
    cover:
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70",
    titre: "La diarrhée chez l’enfant",
    extrait:
      "La diarrhée est fréquente chez l’enfant. La réhydratation est le geste qui sauve. Quand consulter.",
    corps: [
      "La diarrhée est souvent causée par une infection. Le risque principal est la déshydratation, surtout chez le nourrisson.",
      "Donne à boire souvent de l’eau propre et des sels de réhydratation orale (SRO). Continue à nourrir l’enfant : riz, banane, bouillie.",
      "Consulte rapidement si l’enfant refuse de boire, a les yeux creux, urine peu, ou si la diarrhée dure plus de 3 jours.",
    ],
    auteurId: "amina",
    publishedAt: "2026-10-22",
    vues: 410,
    likes: 48,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: "fievre-enfant",
    categorie: "sante-enfant",
    cover:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=70",
    titre: "La fièvre chez l’enfant",
    extrait:
      "Une fièvre n’est pas toujours grave, mais certains signes doivent faire consulter sans attendre.",
    corps: [
      "La fièvre est une réaction normale de défense. Chez l’enfant, elle est fréquente et souvent bénigne.",
      "Mesure la température, donne à boire, découvre l’enfant. Ne donne pas de médicament sans avis si l’enfant est très jeune.",
      "Consulte en urgence si l’enfant a moins de 3 mois, fait des convulsions, est très somnolent, ou refuse de boire.",
    ],
    auteurId: "amina",
    publishedAt: "2026-10-18",
    vues: 380,
    likes: 42,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: "faible-poids",
    categorie: "sante-enfant",
    cover:
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=70",
    titre: "Le faible poids de naissance",
    extrait:
      "Un bébé de faible poids doit être suivi de près. Les signes qui doivent alerter.",
    corps: [
      "Un poids de naissance inférieur à 2,5 kg nécessite une surveillance particulière.",
      "L’allaitement maternel fréquent, le peau à peau et une bonne hygiène sont essentiels.",
      "Consulte rapidement si le bébé boit mal, a froid, ou s’il ne prend pas de poids.",
    ],
    auteurId: "estelle",
    publishedAt: "2026-10-01",
    vues: 210,
    likes: 24,
    commentaires: [],
    estFichePathologie: true,
  },
  {
    key: "nutrition",
    categorie: "education",
    cover:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=70",
    titre: "Bien manger au quotidien",
    extrait:
      "Une alimentation variée protège le corps à tout âge. Les repères simples pour composer ses repas avec des produits locaux.",
    corps: [
      "Une assiette équilibrée associe des céréales ou tubercules (riz, maïs, manioc, plantain), des légumes, des protéines (poisson, œufs, haricots, arachides) et des fruits.",
      "Varie les couleurs : feuilles vertes, carottes, tomates, papayes. Chaque couleur apporte des vitamines différentes.",
      "Limite le sel, le sucre et les fritures répétées. Bois de l’eau plutôt que des boissons sucrées.",
    ],
    auteurId: "nadege",
    publishedAt: "2026-11-10",
    vues: 760,
    likes: 83,
    commentaires: [],
  },
  {
    key: "sante-mentale",
    categorie: "education",
    cover:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=70",
    titre: "Prendre soin de sa santé mentale",
    extrait:
      "Le stress, l’anxiété, la tristesse persistante ne sont pas une fatalité. Parler, consulter, se faire aider.",
    corps: [
      "La santé mentale fait partie de la santé. Le stress prolongé, l’anxiété ou une tristesse qui dure plusieurs semaines méritent une attention particulière.",
      "Parler à quelqu’un de confiance est un premier pas. Un professionnel (médecin, psychologue) peut aider à trouver les ressources adaptées.",
      "En cas d’idées noires ou de danger, il faut consulter immédiatement. Ne reste pas seul(e).",
    ],
    auteurId: "estelle",
    publishedAt: "2026-10-15",
    vues: 320,
    likes: 39,
    commentaires: [],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const LOCALE = "fr-FR";
const BASE_URL = "https://dps-minsante.cm/sante";
const FB_APP_ID = "";
const CAROUSEL_COUNT = 3;
const MODAL_MARGIN = 20;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function tempsLecture(a: Article): number {
  const mots = [a.titre, a.extrait, ...a.corps].join(" ").split(/\s+/).length;
  return Math.max(1, Math.ceil(mots / 200));
}

const glass: object =
  Platform.OS === "web" ? ({ backdropFilter: "blur(6px)" } as object) : {};

const glassStrong: object =
  Platform.OS === "web" ? ({ backdropFilter: "blur(16px)" } as object) : {};

const IMG_BLUR = Platform.OS === "web" ? 0 : 3;

/* ------------------------------------------------------------------ */
/*  Partage : 6 réseaux + copier le lien                               */
/* ------------------------------------------------------------------ */

const enc = encodeURIComponent;

type Reseau = {
  key: string;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  href: (url: string, texte: string) => string;
  nativeHref?: (url: string, texte: string) => string;
};

const RESEAUX: Reseau[] = [
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: "whatsapp",
    color: "#25D366",
    href: (u, t) => `https://wa.me/?text=${enc(`${t}\n${u}`)}`,
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: "facebook",
    color: "#1877F2",
    href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`,
  },
  {
    key: "messenger",
    label: "Messenger",
    icon: "facebook-messenger",
    color: "#0A7CFF",
    href: (u) =>
      FB_APP_ID
        ? `https://www.facebook.com/dialog/send?link=${enc(u)}&app_id=${FB_APP_ID}&redirect_uri=${enc(u)}`
        : `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`,
    nativeHref: (u) => `fb-messenger://share/?link=${enc(u)}`,
  },
  {
    key: "telegram",
    label: "Telegram",
    icon: "telegram",
    color: "#229ED9",
    href: (u, t) => `https://t.me/share/url?url=${enc(u)}&text=${enc(t)}`,
  },
  {
    key: "x",
    label: "X",
    icon: "twitter",
    color: "#111111",
    href: (u, t) =>
      `https://twitter.com/intent/tweet?text=${enc(t)}&url=${enc(u)}`,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: "linkedin",
    color: "#0A66C2",
    href: (u) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${enc(u)}`,
  },
];

async function ouvrir(url: string) {
  if (Platform.OS === "web") {
    (globalThis as any).open?.(url, "_blank", "noopener,noreferrer");
    return;
  }
  await Linking.openURL(url);
}

function ShareSheet({
  article,
  onClose,
}: {
  article: Article | null;
  onClose: () => void;
}) {
  const [copie, setCopie] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCopie(false);
  }, [article?.key]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const url = article ? `${BASE_URL}/${article.key}` : "";
  const texte = article ? `${article.titre} — ${article.extrait}` : "";

  const partagerVers = async (r: Reseau) => {
    if (!article) return;
    try {
      if (r.nativeHref && Platform.OS !== "web") {
        try {
          await Linking.openURL(r.nativeHref(url, texte));
        } catch {
          await ouvrir(r.href(url, texte));
        }
      } else {
        await ouvrir(r.href(url, texte));
      }
      onClose();
    } catch {
      /* application non disponible */
    }
  };

  const copier = async () => {
    try {
      await Clipboard.setStringAsync(url);
      setCopie(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopie(false), 2200);
    } catch {
      /* rien à faire */
    }
  };

  const plus = async () => {
    try {
      await Share.share(
        Platform.OS === "ios"
          ? { message: texte, url }
          : { message: `${texte}\n${url}` },
      );
      onClose();
    } catch {
      /* annulé ou non supporté */
    }
  };

  return (
    <Modal
      visible={!!article}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.sheetRoot}>
        <Pressable
          accessibilityLabel="Fermer"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        {article ? (
          <View style={styles.sheet}>
            <View style={styles.sheetGrabber} />

            <View style={styles.sheetHead}>
              <Image
                source={{ uri: article.cover }}
                style={styles.sheetThumb}
              />
              <View style={styles.metaText}>
                <T style={styles.sheetTitle}>Partager l’article</T>
                <T style={styles.sheetSub} numberOfLines={1}>
                  {article.titre}
                </T>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer"
                onPress={onClose}
                hitSlop={8}
                style={styles.sheetClose}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </Pressable>
            </View>

            <View style={styles.networkGrid}>
              {RESEAUX.map((r) => (
                <Pressable
                  key={r.key}
                  accessibilityRole="button"
                  accessibilityLabel={`Partager sur ${r.label}`}
                  onPress={() => partagerVers(r)}
                  style={({ pressed }) => [
                    styles.network,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[styles.networkCircle, { backgroundColor: r.color }]}
                  >
                    <MaterialCommunityIcons
                      name={r.icon}
                      size={28}
                      color="#FFFFFF"
                    />
                  </View>
                  <T style={styles.networkLabel}>{r.label}</T>
                </Pressable>
              ))}
            </View>

            <View style={styles.linkBox}>
              <Ionicons name="link-outline" size={18} color={colors.muted} />
              <Text style={styles.linkText} numberOfLines={1}>
                {url}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copier le lien"
                onPress={copier}
                style={[styles.copyBtn, copie && styles.copyBtnDone]}
              >
                <Ionicons
                  name={copie ? "checkmark" : "copy-outline"}
                  size={16}
                  color="#FFFFFF"
                />
                <T style={styles.copyText}>{copie ? "Copié" : "Copier"}</T>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={plus}
              style={({ pressed }) => [
                styles.moreRow,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="ellipsis-horizontal-circle-outline"
                size={20}
                color={colors.inkSoft}
              />
              <T style={styles.moreText}>Plus d’options</T>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Écran                                                              */
/* ------------------------------------------------------------------ */

export default function SanteScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [ouvert, setOuvert] = useState<Article | null>(null);
  const [partage, setPartage] = useState<Article | null>(null);
  const [likes, setLikes] = useState<Record<string, number>>(() =>
    Object.fromEntries(ARTICLES.map((a) => [a.key, a.likes])),
  );
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggleLike = (key: string) => {
    setLiked((prev) => {
      const next = !prev[key];
      setLikes((l) => ({ ...l, [key]: (l[key] ?? 0) + (next ? 1 : -1) }));
      return { ...prev, [key]: next };
    });
  };

  const liste =
    filtre === "tous"
      ? ARTICLES
      : ARTICLES.filter((a) => a.categorie === filtre);
  const vedettes = liste.slice(0, CAROUSEL_COUNT);
  const reste = liste.slice(CAROUSEL_COUNT);
  const compte = (f: Filtre) =>
    f === "tous"
      ? ARTICLES.length
      : ARTICLES.filter((a) => a.categorie === f).length;

  const renderCard = (a: Article, hero: boolean) => (
    <ArticleCard
      key={a.key}
      article={a}
      hero={hero}
      isWide={isWide}
      likes={likes[a.key] ?? a.likes}
      liked={!!liked[a.key]}
      onLike={() => toggleLike(a.key)}
      onShare={() => setPartage(a)}
      onOpen={() => setOuvert(a)}
    />
  );

  return (
    <Master title="Santé">
      <View style={styles.container}>
        {/* En-tête — pleine largeur */}
        <View style={styles.header}>
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowDot} />
            <T style={styles.eyebrow}>CENTRE DE SAVOIR SANTÉ</T>
          </View>
          <T style={styles.heroTitle}>Éducation & Prévention</T>
          <T style={styles.heroLede}>
            Des articles courts et fiables, écrits et relus par des
            professionnels de santé.
          </T>
        </View>

        {/* Sélecteur segmenté, sur sa propre ligne */}
        <View style={styles.segmentWrap}>
          <View style={styles.segment}>
            <SegmentItem
              label="Tous"
              count={compte("tous")}
              active={filtre === "tous"}
              onPress={() => setFiltre("tous")}
            />
            {CATEGORIES.map((c) => (
              <SegmentItem
                key={c.slug}
                label={c.label}
                count={compte(c.slug)}
                active={filtre === c.slug}
                onPress={() => setFiltre(c.slug)}
              />
            ))}
          </View>
        </View>

        {/* Carrousel « À la une » */}
        {vedettes.length > 0 ? (
          <Carrousel
            articles={vedettes}
            isWide={isWide}
            renderSlide={(a) => renderCard(a, true)}
          />
        ) : null}

        {/* Autres articles */}
        {reste.length > 0 ? (
          <View style={styles.restWrap}>
            <T style={styles.sectionTitle}>Plus d’articles</T>
            <View style={[styles.tiles, isWide && styles.tilesWide]}>
              {reste.map((a) => renderCard(a, false))}
            </View>
          </View>
        ) : null}

        {/* Note */}
        <View style={styles.noteBox}>
          <View style={styles.noteIcon}>
            <Ionicons name="information" size={14} color={colors.primary} />
          </View>
          <T style={styles.note}>
            Ces contenus sont informatifs. Ils ne remplacent pas l’avis d’un
            professionnel de santé.
          </T>
        </View>
      </View>

      <ArticleModal
        article={ouvert}
        likes={ouvert ? (likes[ouvert.key] ?? ouvert.likes) : 0}
        liked={ouvert ? !!liked[ouvert.key] : false}
        onLike={() => ouvert && toggleLike(ouvert.key)}
        onClose={() => setOuvert(null)}
      />

      <ShareSheet article={partage} onClose={() => setPartage(null)} />
    </Master>
  );
}

/* ------------------------------------------------------------------ */
/*  Carrousel                                                          */
/* ------------------------------------------------------------------ */

function Carrousel({
  articles,
  isWide,
  renderSlide,
}: {
  articles: Article[];
  isWide: boolean;
  renderSlide: (a: Article) => React.ReactNode;
}) {
  const [w, setW] = useState(0);
  const [index, setIndex] = useState(0);
  const ref = useRef<ScrollView>(null);
  const indexRef = useRef(0);
  const interagi = useRef(false);

  const aller = (i: number) => {
    const n = Math.max(0, Math.min(articles.length - 1, i));
    ref.current?.scrollTo({ x: n * w, animated: true });
    indexRef.current = n;
    setIndex(n);
  };

  const signature = articles.map((a) => a.key).join("|");
  useEffect(() => {
    ref.current?.scrollTo({ x: 0, animated: false });
    indexRef.current = 0;
    setIndex(0);
  }, [signature]);

  useEffect(() => {
    if (articles.length < 2 || !w) return;
    const id = setInterval(() => {
      if (interagi.current) return;
      aller((indexRef.current + 1) % articles.length);
    }, 6000);
    return () => clearInterval(id);
  }, [articles.length, w]);

  const multiple = articles.length > 1;
  const coverH = isWide ? 420 : 340;

  return (
    <View>
      <View
        style={styles.card}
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
            {articles.map((a) => (
              <View key={a.key} style={{ width: w }}>
                {renderSlide(a)}
              </View>
            ))}
          </ScrollView>
        ) : null}

        {multiple && isWide && w > 0 ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Article précédent"
              onPress={() => {
                interagi.current = true;
                aller(index === 0 ? articles.length - 1 : index - 1);
              }}
              style={[
                styles.arrow,
                styles.arrowLeft,
                { top: coverH / 2 - 22 },
                glassStrong,
              ]}
            >
              <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Article suivant"
              onPress={() => {
                interagi.current = true;
                aller((index + 1) % articles.length);
              }}
              style={[
                styles.arrow,
                styles.arrowRight,
                { top: coverH / 2 - 22 },
                glassStrong,
              ]}
            >
              <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
            </Pressable>
          </>
        ) : null}
      </View>

      {multiple ? (
        <View style={styles.dots}>
          {articles.map((a, i) => (
            <Pressable
              key={a.key}
              accessibilityRole="button"
              accessibilityLabel={`Aller à l’article ${i + 1}`}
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

/* ------------------------------------------------------------------ */
/*  Sélecteur segmenté                                                 */
/* ------------------------------------------------------------------ */

function SegmentItem({
  label,
  count,
  active,
  onPress,
}: {
  label: string;
  count: number;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.segItem, active && styles.segItemActive]}
    >
      <T style={[styles.segText, active && styles.segTextActive]}>{label}</T>
      <View style={[styles.segCount, active && styles.segCountActive]}>
        <Text
          style={[styles.segCountText, active && styles.segCountTextActive]}
        >
          {count}
        </Text>
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  Boutons d’action ronds                                             */
/* ------------------------------------------------------------------ */

function ActionBtn({
  icon,
  label,
  onPress,
  active,
  tint,
  text,
  primary,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  active?: boolean;
  tint?: string;
  text?: string;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.actionBtn,
        primary && styles.actionBtnPrimary,
        active && styles.actionBtnActive,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={icon}
        size={18}
        color={primary ? "#FFFFFF" : (tint ?? colors.inkSoft)}
      />
      {text ? (
        <Text
          style={[
            styles.actionText,
            primary && { color: "#FFFFFF" },
            tint ? { color: tint } : null,
          ]}
        >
          {text}
        </Text>
      ) : null}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  Carte article                                                      */
/* ------------------------------------------------------------------ */

function ArticleCard({
  article,
  hero,
  isWide,
  likes,
  liked,
  onLike,
  onShare,
  onOpen,
}: {
  article: Article;
  hero: boolean;
  isWide: boolean;
  likes: number;
  liked: boolean;
  onLike: () => void;
  onShare: () => void;
  onOpen: () => void;
}) {
  const router = useRouter();
  const categorie = CATEGORIE_BY_SLUG[article.categorie];
  const auteur = AUTEUR_BY_ID[article.auteurId];

  return (
    <View style={[!hero && styles.card, !hero && isWide && styles.cardTile]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={article.titre}
        onPress={onOpen}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <View
          style={[
            styles.cover,
            hero
              ? isWide
                ? styles.coverHeroWide
                : styles.coverHero
              : styles.coverTile,
          ]}
        >
          <Image
            source={{ uri: article.cover }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            blurRadius={IMG_BLUR}
          />

          <View style={[styles.panel, glass]}>
            <T
              style={[styles.title, hero && styles.titleHero]}
              numberOfLines={hero ? 3 : 2}
            >
              {article.titre}
            </T>
            {hero || isWide ? (
              <T style={styles.excerpt} numberOfLines={2}>
                {article.extrait}
              </T>
            ) : null}
          </View>

          <View style={styles.coverTop}>
            <View style={[styles.chip, { backgroundColor: categorie.color }]}>
              <T style={styles.chipText}>{categorie.label}</T>
            </View>
            {article.estFichePathologie ? (
              <View style={styles.chipGlass}>
                <Ionicons name="medical-outline" size={12} color="#FFFFFF" />
                <T style={styles.chipText}>Fiche</T>
              </View>
            ) : null}
            {hero ? (
              <View style={styles.chipGlass}>
                <Ionicons name="sparkles" size={12} color="#FFFFFF" />
                <T style={styles.chipText}>À la une</T>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.meta}>
          <Image source={{ uri: auteur.photo }} style={styles.avatar} />
          <View style={styles.metaText}>
            <Text style={styles.author} numberOfLines={1}>
              {auteur.nom}
            </Text>
            <T style={styles.date} numberOfLines={1}>
              {`${formatDate(article.publishedAt)} · ${tempsLecture(article)} min`}
            </T>
          </View>
        </View>

        {article.relectureAt ? (
          <View style={styles.relectureRow}>
            <Ionicons
              name="checkmark-circle"
              size={12}
              color={colors.primary}
            />
            <T style={styles.relectureText} numberOfLines={1}>
              {`Relu par ${AUTEUR_BY_ID[article.relecteurId!]?.nom ?? "un professionnel"} le ${formatDate(article.relectureAt)}`}
            </T>
          </View>
        ) : null}
      </Pressable>

      <View style={styles.dock}>
        <View style={styles.dockStats}>
          <View style={styles.stat}>
            <Ionicons name="eye-outline" size={15} color={colors.muted} />
            <T style={styles.statText}>{`${article.vues}`}</T>
          </View>
          <View style={styles.stat}>
            <Ionicons
              name="chatbubble-outline"
              size={14}
              color={colors.muted}
            />
            <T style={styles.statText}>{`${article.commentaires.length}`}</T>
          </View>
        </View>

        <View style={styles.dockActions}>
          <ActionBtn
            icon="people-outline"
            label="Trouver un médecin"
            onPress={() => router.push("/medecins")}
            primary
          />
          <ActionBtn
            icon="share-social-outline"
            label="Partager"
            onPress={onShare}
          />
          <ActionBtn
            icon={liked ? "heart" : "heart-outline"}
            label="Aimer"
            onPress={onLike}
            active={liked}
            tint={liked ? colors.danger : undefined}
            text={`${likes}`}
          />
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Modal lecture + commentaires                                       */
/* ------------------------------------------------------------------ */

function ArticleModal({
  article,
  likes,
  liked,
  onLike,
  onClose,
}: {
  article: Article | null;
  likes: number;
  liked: boolean;
  onLike: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [comments, setComments] = useState<Commentaire[]>([]);
  const [progress, setProgress] = useState(0);
  const [partageOuvert, setPartageOuvert] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const commentsY = useRef(0);

  useEffect(() => {
    setComments(article ? article.commentaires : []);
    setDraft("");
    setProgress(0);
    setPartageOuvert(false);
  }, [article?.key]);

  const envoyer = () => {
    if (!draft.trim()) return;
    const nouveau: Commentaire = {
      id: `local-${Date.now()}`,
      auteur: "Toi",
      photo:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=70",
      texte: draft.trim(),
      date: new Date().toISOString(),
      likes: 0,
    };
    setComments((prev) => [nouveau, ...prev]);
    setDraft("");
  };

  const categorie = article ? CATEGORIE_BY_SLUG[article.categorie] : null;
  const auteur = article ? AUTEUR_BY_ID[article.auteurId] : null;
  const relecteur = article?.relecteurId
    ? AUTEUR_BY_ID[article.relecteurId]
    : null;

  return (
    <Modal
      visible={!!article}
      animationType="slide"
      onRequestClose={onClose}
      transparent
    >
      <View style={styles.modalRoot}>
        <Pressable
          accessibilityLabel="Fermer"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <View style={styles.modalSheet}>
          {article && categorie && auteur ? (
            <>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressBar,
                    { width: `${Math.round(progress * 100)}%` },
                  ]}
                />
              </View>

              <ScrollView
                ref={scrollRef}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={(e) => {
                  const { contentOffset, contentSize, layoutMeasurement } =
                    e.nativeEvent;
                  const max = contentSize.height - layoutMeasurement.height;
                  setProgress(
                    max > 0
                      ? Math.min(1, Math.max(0, contentOffset.y / max))
                      : 0,
                  );
                }}
                contentContainerStyle={styles.modalScroll}
              >
                <View style={styles.modalCover}>
                  <Image
                    source={{ uri: article.cover }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                    blurRadius={IMG_BLUR}
                  />

                  <View style={[styles.panel, glass]}>
                    <T style={styles.modalTitle}>{article.titre}</T>
                  </View>

                  <View style={styles.grabber} />

                  <View style={styles.modalTopBar}>
                    <View
                      style={[
                        styles.chip,
                        { backgroundColor: categorie.color },
                      ]}
                    >
                      <T style={styles.chipText}>{categorie.label}</T>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Fermer"
                      onPress={onClose}
                      hitSlop={8}
                      style={[styles.roundGlass, glassStrong]}
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.modalContent}>
                  <View style={styles.modalAuthor}>
                    <Image
                      source={{ uri: auteur.photo }}
                      style={styles.avatarLg}
                    />
                    <View style={styles.metaText}>
                      <Text style={styles.authorLg}>{auteur.nom}</Text>
                      <T style={styles.role}>{auteur.role}</T>
                      {auteur.numeroOrdre ? (
                        <T
                          style={styles.role}
                        >{`N° ordre ${auteur.numeroOrdre}`}</T>
                      ) : null}
                    </View>
                    <View style={styles.readTime}>
                      <Ionicons
                        name="time-outline"
                        size={13}
                        color={colors.inkSoft}
                      />
                      <T
                        style={styles.readTimeText}
                      >{`${tempsLecture(article)} min`}</T>
                    </View>
                  </View>

                  <View style={styles.datesRow}>
                    <T style={styles.modalDate}>
                      {`Publié le ${formatDate(article.publishedAt)}`}
                    </T>
                    {article.updatedAt &&
                    article.updatedAt !== article.publishedAt ? (
                      <T style={styles.modalDate}>
                        {`Mis à jour le ${formatDate(article.updatedAt)}`}
                      </T>
                    ) : null}
                  </View>

                  {article.relectureAt && relecteur ? (
                    <View style={styles.relectureBox}>
                      <Ionicons
                        name="shield-checkmark"
                        size={14}
                        color={colors.primary}
                      />
                      <T style={styles.relectureBoxText}>
                        {`Relu par ${relecteur.nom} le ${formatDate(article.relectureAt)}`}
                      </T>
                    </View>
                  ) : null}

                  <View style={styles.lede}>
                    <View style={styles.ledeBar} />
                    <T style={styles.ledeText}>{article.extrait}</T>
                  </View>

                  <View style={styles.modalBodyText}>
                    {article.corps.map((p, i) => (
                      <T key={i} style={styles.modalParagraph}>
                        {p}
                      </T>
                    ))}
                  </View>

                  <View
                    style={styles.commentsSection}
                    onLayout={(e) =>
                      (commentsY.current = e.nativeEvent.layout.y)
                    }
                  >
                    <View style={styles.commentsHead}>
                      <T style={styles.commentsTitle}>Discussion</T>
                      <View style={styles.commentCount}>
                        <Text style={styles.commentCountText}>
                          {comments.length}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.commentForm}>
                      <TextInput
                        value={draft}
                        onChangeText={setDraft}
                        placeholder="Écris un commentaire…"
                        placeholderTextColor={colors.muted}
                        multiline
                        style={styles.commentInput}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Envoyer"
                        onPress={envoyer}
                        disabled={!draft.trim()}
                        style={[
                          styles.sendBtn,
                          !draft.trim() && styles.sendBtnOff,
                        ]}
                      >
                        <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
                      </Pressable>
                    </View>

                    {comments.length === 0 ? (
                      <View style={styles.empty}>
                        <Ionicons
                          name="chatbubbles-outline"
                          size={26}
                          color={colors.muted}
                        />
                        <T style={styles.noComment}>
                          Sois le premier à commenter.
                        </T>
                      </View>
                    ) : (
                      <View style={styles.commentList}>
                        {comments.map((c) => (
                          <View key={c.id} style={styles.comment}>
                            <Image
                              source={{ uri: c.photo }}
                              style={styles.avatarSm}
                            />
                            <View style={styles.commentBubble}>
                              <View style={styles.commentTop}>
                                <Text style={styles.commentAuthor}>
                                  {c.auteur}
                                </Text>
                                <T style={styles.commentDate}>
                                  {formatDate(c.date)}
                                </T>
                              </View>
                              <Text style={styles.commentText}>{c.texte}</Text>
                              <View style={styles.commentLike}>
                                <Ionicons
                                  name="heart-outline"
                                  size={13}
                                  color={colors.muted}
                                />
                                <Text style={styles.commentLikeText}>
                                  {c.likes}
                                </Text>
                              </View>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              </ScrollView>

              <View style={styles.floatWrap} pointerEvents="box-none">
                <View style={[styles.floatDock, glassStrong]}>
                  <ActionBtn
                    icon="people-outline"
                    label="Trouver un médecin"
                    onPress={() => {
                      onClose();
                      router.push("/medecins");
                    }}
                    primary
                  />
                  <ActionBtn
                    icon={liked ? "heart" : "heart-outline"}
                    label="Aimer"
                    onPress={onLike}
                    active={liked}
                    tint={liked ? colors.danger : undefined}
                    text={`${likes}`}
                  />
                  <ActionBtn
                    icon="chatbubble-outline"
                    label="Aller aux commentaires"
                    onPress={() =>
                      scrollRef.current?.scrollTo({
                        y: commentsY.current + 200,
                        animated: true,
                      })
                    }
                    text={`${comments.length}`}
                  />
                  <View style={styles.dockSep} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Partager"
                    onPress={() => setPartageOuvert(true)}
                    style={({ pressed }) => [
                      styles.shareMain,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons name="share-social" size={18} color="#FFFFFF" />
                    <T style={styles.shareMainText}>Partager</T>
                  </Pressable>
                </View>
              </View>
            </>
          ) : null}
        </View>

        <ShareSheet
          article={partageOuvert ? article : null}
          onClose={() => setPartageOuvert(false)}
        />
      </View>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const PAD = 20;
const SECTION = 40;
const GAP = 20;
const INK_GLASS = "rgba(8, 18, 22, 0.55)";
const PANEL_GLASS = "rgba(8, 18, 22, 0.48)";

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    paddingTop: space.md,
    paddingBottom: SECTION,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },

  header: {
    marginBottom: space.lg,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: space.md,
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
    marginTop: space.md,
    lineHeight: 24,
    maxWidth: 700,
  },

  segmentWrap: {
    marginBottom: SECTION - 8,
  },
  segment: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignSelf: "flex-start",
    padding: 5,
    gap: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.sand,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  segItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: radius.pill,
  },
  segItemActive: { backgroundColor: colors.ink, ...shadow.soft },
  segText: {
    ...font.small,
    fontFamily: "Comfortaa_600SemiBold",
    color: colors.inkSoft,
  },
  segTextActive: { color: "#FFFFFF" },
  segCount: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sandDeep,
  },
  segCountActive: { backgroundColor: "rgba(255,255,255,0.2)" },
  segCountText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: colors.inkSoft,
  },
  segCountTextActive: { color: "#FFFFFF" },

  arrow: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: INK_GLASS,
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
    marginTop: space.lg,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotActive: { width: 28, backgroundColor: colors.primary },

  restWrap: { marginTop: SECTION },
  sectionTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 20,
    color: colors.ink,
    marginBottom: space.lg,
  },
  tiles: { gap: GAP },
  tilesWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    borderRadius: 28,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    overflow: "hidden",
    ...shadow.soft,
  },
  cardTile: { width: "48.5%" },

  cover: {
    width: "100%",
    overflow: "hidden",
    backgroundColor: colors.sandDeep,
  },
  coverHero: { height: 340 },
  coverHeroWide: { height: 420 },
  coverTile: { height: 240 },
  coverTop: { flexDirection: "row", gap: space.sm, padding: space.lg },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  chipGlass: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  chipText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },

  panel: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    padding: PAD,
    paddingTop: 72,
    gap: space.sm,
    backgroundColor: PANEL_GLASS,
  },
  title: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 19,
    lineHeight: 26,
    color: "#FFFFFF",
  },
  titleHero: { fontSize: 26, lineHeight: 34 },
  excerpt: {
    ...font.small,
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(255,255,255,0.88)",
  },

  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: PAD,
    paddingTop: PAD,
    paddingBottom: space.lg,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sandDeep,
  },
  avatarLg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.sandDeep,
  },
  avatarSm: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.sandDeep,
  },
  metaText: { flex: 1, minWidth: 0 },
  author: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 14,
    color: colors.ink,
  },
  authorLg: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 15,
    color: colors.ink,
  },
  role: { ...font.small, fontSize: 12, color: colors.muted, marginTop: 3 },
  date: { ...font.small, fontSize: 12, color: colors.muted, marginTop: 3 },

  relectureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: PAD,
    paddingBottom: space.lg,
  },
  relectureText: {
    ...font.small,
    fontSize: 11,
    color: colors.primary,
    flex: 1,
  },

  dock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    rowGap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.sand,
  },
  dockStats: { flexDirection: "row", gap: space.lg, paddingLeft: space.sm },
  dockActions: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  stat: { flexDirection: "row", alignItems: "center", gap: 6 },
  statText: { ...font.small, fontSize: 12, color: colors.muted },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minWidth: 44,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  actionBtnPrimary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  actionBtnActive: {
    backgroundColor: colors.primarySoft,
    borderColor: "transparent",
  },
  actionText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.inkSoft,
  },

  noteBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    marginTop: SECTION,
    padding: space.lg,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.sand,
  },
  noteIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  note: {
    flex: 1,
    ...font.small,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18,
  },

  sheetRoot: {
    flex: 1,
    justifyContent: "flex-end",
    padding: MODAL_MARGIN,
    backgroundColor: "rgba(5, 12, 16, 0.6)",
  },
  sheet: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    backgroundColor: colors.surface,
    borderRadius: 32,
    ...shadow.card,
  },
  sheetGrabber: {
    alignSelf: "center",
    width: 44,
    height: 4,
    borderRadius: 2,
    marginBottom: space.lg,
    backgroundColor: colors.line,
  },
  sheetHead: { flexDirection: "row", alignItems: "center", gap: space.md },
  sheetThumb: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.sandDeep,
  },
  sheetTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 17,
    color: colors.ink,
  },
  sheetSub: { ...font.small, fontSize: 13, color: colors.muted, marginTop: 3 },
  sheetClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
  },

  networkGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: space.xl,
    marginTop: SECTION - 8,
  },
  network: { width: "33.333%", alignItems: "center", gap: space.sm },
  networkCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
  },
  networkLabel: {
    ...font.small,
    fontSize: 12,
    fontFamily: "Comfortaa_600SemiBold",
    color: colors.inkSoft,
  },

  linkBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    marginTop: SECTION - 8,
    paddingLeft: space.lg,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.sand,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  linkText: { flex: 1, minWidth: 0, fontSize: 13, color: colors.inkSoft },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 21,
    backgroundColor: colors.ink,
  },
  copyBtnDone: { backgroundColor: colors.primary },
  copyText: { fontFamily: "Comfortaa_700Bold", fontSize: 13, color: "#FFFFFF" },

  moreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    height: 48,
    marginTop: space.md,
  },
  moreText: {
    ...font.small,
    fontSize: 14,
    fontFamily: "Comfortaa_600SemiBold",
    color: colors.inkSoft,
  },

  modalRoot: {
    flex: 1,
    justifyContent: "center",
    padding: MODAL_MARGIN,
    backgroundColor: "rgba(5, 12, 16, 0.6)",
  },
  modalSheet: {
    flex: 1,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: 32,
    overflow: "hidden",
    ...shadow.card,
  },
  modalScroll: { paddingBottom: 140 },

  progressTrack: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    zIndex: 5,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  progressBar: { height: 3, backgroundColor: colors.primary },

  modalCover: {
    width: "100%",
    height: 340,
    overflow: "hidden",
    backgroundColor: colors.sandDeep,
  },
  grabber: {
    position: "absolute",
    top: 10,
    alignSelf: "center",
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.75)",
  },
  modalTopBar: {
    position: "absolute",
    top: 24,
    left: space.lg,
    right: space.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  roundGlass: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: INK_GLASS,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.25)",
  },
  modalTitle: { ...font.h2, color: "#FFFFFF" },

  modalContent: { paddingHorizontal: 24, paddingTop: 28 },
  modalAuthor: { flexDirection: "row", alignItems: "center", gap: space.md },
  readTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.sand,
  },
  readTimeText: { ...font.small, fontSize: 12, color: colors.inkSoft },
  datesRow: { flexDirection: "row", gap: space.md, marginTop: space.md },
  modalDate: { ...font.small, fontSize: 12, color: colors.muted },
  relectureBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: space.md,
    padding: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  relectureBoxText: {
    ...font.small,
    fontSize: 12,
    color: colors.primary,
    flex: 1,
  },

  lede: { flexDirection: "row", gap: space.lg, marginTop: SECTION - 8 },
  ledeBar: { width: 3, borderRadius: 2, backgroundColor: colors.primary },
  ledeText: {
    flex: 1,
    ...font.body,
    fontSize: 17,
    lineHeight: 28,
    color: colors.ink,
  },

  modalBodyText: { marginTop: SECTION - 8, gap: space.xl },
  modalParagraph: { ...font.body, color: colors.inkSoft, lineHeight: 28 },

  floatWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingBottom: 20,
    paddingHorizontal: space.lg,
  },
  floatDock: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    padding: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...shadow.card,
  },
  dockSep: {
    width: 1,
    height: 24,
    backgroundColor: colors.line,
    marginHorizontal: 2,
  },
  shareMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: colors.primary,
  },
  shareMainText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  commentsSection: { marginTop: SECTION + 8 },
  commentsHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    marginBottom: space.lg,
  },
  commentsTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 20,
    color: colors.ink,
  },
  commentCount: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  commentCountText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.primary,
  },

  commentForm: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: space.sm,
    padding: 8,
    paddingLeft: space.lg,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.sand,
    marginBottom: space.xl,
  },
  commentInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  sendBtnOff: { opacity: 0.35 },

  empty: { alignItems: "center", gap: space.sm, paddingVertical: SECTION },
  noComment: { ...font.small, color: colors.muted, textAlign: "center" },

  commentList: { gap: space.lg },
  comment: { flexDirection: "row", gap: space.md, alignItems: "flex-start" },
  commentBubble: {
    flex: 1,
    minWidth: 0,
    padding: space.lg,
    gap: 6,
    borderRadius: 20,
    borderTopLeftRadius: 6,
    backgroundColor: colors.sand,
  },
  commentTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.sm,
  },
  commentAuthor: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.ink,
  },
  commentText: {
    ...font.small,
    fontSize: 14,
    color: colors.inkSoft,
    lineHeight: 21,
  },
  commentDate: { ...font.small, fontSize: 11, color: colors.muted },
  commentLike: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  commentLikeText: { ...font.small, fontSize: 11, color: colors.muted },
});
