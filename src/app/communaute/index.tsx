import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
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
} from "react-native";

import { Master } from "@/components/layout";
import type { IconName } from "@/lib/navigation";
import { useTriage } from "@/store";
import { colors, font, radius, shadow, space } from "@/theme";

/* ═══════════════════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════════════════ */

type TabKey = "popular" | "recent" | "my_groups" | "near_me";
type NavKey =
  | "feed"
  | "groups"
  | "events"
  | "trends"
  | "saved"
  | "notifications";

type PostComment = {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    verified: boolean;
    role?: string;
  };
  text: string;
  timeAgo: string;
  likes: number;
  liked: boolean;
  replies?: PostComment[];
  reported?: boolean;
};

type Post = {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    verified: boolean;
    pro?: boolean;
    city: string;
  };
  group?: { id: string; name: string; icon: string; color: string };
  timeAgo: string;
  content: string;
  event?: {
    id: string;
    day: string;
    month: string;
    title: string;
    location: string;
    attendees: number;
    max?: number;
    attending: boolean;
  };
  reactions: { count: number; liked: boolean };
  comments: { count: number; items: PostComment[] };
  reported?: boolean;
  saved?: boolean;
};

type Group = {
  id: string;
  name: string;
  icon: IconName;
  color: string;
  members: number;
  joined: boolean;
};

type Member = { id: string; name: string; avatar: string };

type EventItem = {
  id: string;
  title: string;
  location: string;
  day: string;
  month: string;
  attendees: number;
};

type Topic = { tag: string; posts: number };

/* ═══════════════════════════════════════════════════════════════════
   MOCK DATA
   ═══════════════════════════════════════════════════════════════════ */

const AVATARS = {
  a: "https://i.pravatar.cc/150?img=1",
  b: "https://i.pravatar.cc/150?img=5",
  c: "https://i.pravatar.cc/150?img=8",
  d: "https://i.pravatar.cc/150?img=12",
  e: "https://i.pravatar.cc/150?img=20",
  f: "https://i.pravatar.cc/150?img=25",
  g: "https://i.pravatar.cc/150?img=32",
  h: "https://i.pravatar.cc/150?img=45",
};

const NAV_ITEMS: {
  key: NavKey;
  label: string;
  icon: IconName;
  badge?: number;
}[] = [
  { key: "feed", label: "Fil d'actualité", icon: "home-outline" },
  { key: "groups", label: "Groupes", icon: "people-outline", badge: 3 },
  { key: "events", label: "Événements", icon: "calendar-outline" },
  { key: "trends", label: "Tendances", icon: "flame-outline" },
  { key: "saved", label: "Sauvegardés", icon: "bookmark-outline" },
  {
    key: "notifications",
    label: "Notifications",
    icon: "notifications-outline",
    badge: 2,
  },
];

const MOCK_GROUPS: Group[] = [
  {
    id: "paludisme",
    name: "Paludisme",
    icon: "bug-outline",
    color: colors.accent,
    members: 479,
    joined: false,
  },
  {
    id: "maternite",
    name: "Maternité",
    icon: "heart-outline",
    color: colors.primary,
    members: 853,
    joined: true,
  },
  {
    id: "diabete",
    name: "Diabète",
    icon: "water-outline",
    color: colors.warning,
    members: 412,
    joined: false,
  },
  {
    id: "nutrition",
    name: "Nutrition",
    icon: "leaf-outline",
    color: colors.calm,
    members: 687,
    joined: true,
  },
];

const MOCK_MEMBERS: Member[] = [
  { id: "m1", name: "Amina", avatar: AVATARS.a },
  { id: "m2", name: "Paul", avatar: AVATARS.b },
  { id: "m3", name: "Sandrine", avatar: AVATARS.c },
  { id: "m4", name: "Ibrahim", avatar: AVATARS.d },
  { id: "m5", name: "Grace", avatar: AVATARS.e },
  { id: "m6", name: "Serge", avatar: AVATARS.f },
  { id: "m7", name: "Estelle", avatar: AVATARS.g },
  { id: "m8", name: "Habib", avatar: AVATARS.h },
];

const MOCK_EVENTS: EventItem[] = [
  {
    id: "e1",
    title: "Journée de dépistage gratuit",
    location: "CHU Yaoundé",
    day: "15",
    month: "JAN",
    attendees: 87,
  },
  {
    id: "e2",
    title: "Atelier nutrition & diabète",
    location: "Centre Bonanjo",
    day: "22",
    month: "JAN",
    attendees: 34,
  },
  {
    id: "e3",
    title: "Table ronde maternité",
    location: "Hôpital Central",
    day: "05",
    month: "FÉV",
    attendees: 56,
  },
];

const MOCK_TOPICS: Topic[] = [
  { tag: "#paludisme", posts: 234 },
  { tag: "#grossesse", posts: 189 },
  { tag: "#nutrition", posts: 156 },
  { tag: "#dépistage", posts: 98 },
  { tag: "#santémentale", posts: 71 },
];

const MOCK_POSTS: Post[] = [
  {
    id: "p1",
    author: {
      id: "u1",
      name: "Amina Ngo Bassong",
      avatar: AVATARS.a,
      verified: true,
      city: "Douala",
    },
    group: {
      id: "paludisme",
      name: "Paludisme",
      icon: "🦟",
      color: colors.accent,
    },
    timeAgo: "il y a 2 h",
    content:
      "Mon fils a fait de la fièvre pendant 3 jours. J'ai suivi vos conseils : hydratation, surveillance de la température, direction le centre de santé dès que ça a dépassé 39°C. Merci pour les partages, ça aide vraiment.",
    reactions: { count: 47, liked: false },
    comments: {
      count: 2,
      items: [
        {
          id: "c1",
          author: {
            id: "d1",
            name: "Dr Paul Etoundi",
            avatar: AVATARS.b,
            verified: true,
            role: "Pédiatre",
          },
          text: "Bon réflexe. Une fièvre au-dessus de 39 °C chez l’enfant doit effectivement être évaluée. Continuez la surveillance.",
          timeAgo: "il y a 1 h",
          likes: 18,
          liked: false,
        },
        {
          id: "c2",
          author: {
            id: "u3",
            name: "Grace Ayuk",
            avatar: AVATARS.e,
            verified: false,
          },
          text: "Merci pour le partage, je retiens le seuil des 39 °C.",
          timeAgo: "il y a 45 min",
          likes: 4,
          liked: false,
        },
      ],
    },
  },
  {
    id: "p2",
    author: {
      id: "u2",
      name: "Dr Paul Etoundi",
      avatar: AVATARS.b,
      verified: true,
      pro: true,
      city: "Yaoundé",
    },
    group: {
      id: "maternite",
      name: "Maternité",
      icon: "💗",
      color: colors.primary,
    },
    timeAgo: "il y a 5 h",
    content:
      "Journée portes ouvertes pour les futures mamans : échographies, conseils nutrition, préparation à l'accouchement. Entrée gratuite, inscrivez-vous !",
    event: {
      id: "ev1",
      day: "15",
      month: "JAN",
      title: "Journée portes ouvertes maternité",
      location: "CHU de Yaoundé",
      attendees: 87,
      max: 120,
      attending: false,
    },
    reactions: { count: 89, liked: true },
    comments: {
      count: 0,
      items: [],
    },
  },
  {
    id: "p3",
    author: {
      id: "u3",
      name: "Grace Ayuk",
      avatar: AVATARS.e,
      verified: false,
      city: "Buea",
    },
    timeAgo: "hier",
    content:
      "Astuce du jour pour les parents à petit budget : une banane + une poignée d'arachides = un goûter équilibré et pas cher pour les enfants. Testé et approuvé !",
    reactions: { count: 156, liked: false },
    comments: {
      count: 1,
      items: [
        {
          id: "c3",
          author: {
            id: "u4",
            name: "Nadège Fotso",
            avatar: AVATARS.g,
            verified: true,
            role: "Nutritionniste",
          },
          text: "Très bonne idée, riche en potassium et en bonnes graisses. Pensez à une portion adaptée à l’âge de l’enfant.",
          timeAgo: "il y a 20 h",
          likes: 11,
          liked: false,
        },
      ],
    },
  },
];

/* ═══════════════════════════════════════════════════════════════════
   PAGE PRINCIPALE
   ═══════════════════════════════════════════════════════════════════ */

export default function CommunauteScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { profile } = useTriage();
  const isWide = width >= 1100;
  const isMedium = width >= 768;

  const [activeNav, setActiveNav] = useState<NavKey>("feed");
  const [composeOpen, setComposeOpen] = useState(false);
  const [groups, setGroups] = useState(MOCK_GROUPS);
  const [posts, setPosts] = useState(MOCK_POSTS);
  const [charterAck, setCharterAck] = useState(false);

  // Redirection du bouton Événements vers la page /evenements
  const handleNavChange = (k: NavKey) => {
    if (k === "events") {
      router.push("/evenements");
      return;
    }
    setActiveNav(k);
  };

  const handleJoin = (id: string) =>
    setGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, joined: !g.joined } : g)),
    );

  const handleLike = (id: string) =>
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              reactions: {
                count: p.reactions.count + (p.reactions.liked ? -1 : 1),
                liked: !p.reactions.liked,
              },
            }
          : p,
      ),
    );

  const handleSave = (id: string) =>
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, saved: !p.saved } : p)),
    );

  const handleReportPost = (id: string) =>
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, reported: true } : p)),
    );

  const handleEventRsvp = (eventId: string) =>
    setPosts((prev) =>
      prev.map((p) =>
        p.event && p.event.id === eventId
          ? {
              ...p,
              event: {
                ...p.event,
                attending: !p.event.attending,
                attendees: p.event.attendees + (p.event.attending ? -1 : 1),
              },
            }
          : p,
      ),
    );

  const handleAddComment = (
    postId: string,
    text: string,
    parentId?: string,
  ) => {
    const newComment: PostComment = {
      id: `c_${Date.now()}`,
      author: {
        id: "me",
        name: profile?.name ?? "Moi",
        avatar: AVATARS.d,
        verified: false,
      },
      text,
      timeAgo: "À l'instant",
      likes: 0,
      liked: false,
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const items = parentId
          ? p.comments.items.map((c) =>
              c.id === parentId
                ? { ...c, replies: [...(c.replies ?? []), newComment] }
                : c,
            )
          : [newComment, ...p.comments.items];
        return {
          ...p,
          comments: {
            count: p.comments.count + 1,
            items,
          },
        };
      }),
    );
  };

  const handleLikeComment = (postId: string, commentId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: {
            ...p.comments,
            items: p.comments.items.map((c) =>
              c.id === commentId
                ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) }
                : c,
            ),
          },
        };
      }),
    );
  };

  const handleReportComment = (postId: string, commentId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: {
            ...p.comments,
            items: p.comments.items.map((c) =>
              c.id === commentId ? { ...c, reported: true } : c,
            ),
          },
        };
      }),
    );
  };

  const handleCreatePost = (text: string) => {
    const newPost: Post = {
      id: `p_${Date.now()}`,
      author: {
        id: "me",
        name: profile?.name ?? "Moi",
        avatar: AVATARS.d,
        verified: true,
        city: profile?.city ?? "Cameroun",
      },
      timeAgo: "À l'instant",
      content: text,
      reactions: { count: 0, liked: false },
      comments: { count: 0, items: [] },
    };
    setPosts((prev) => [newPost, ...prev]);
    setComposeOpen(false);
  };

  return (
    <Master title="Communauté" showFooter={false}>
      <View style={styles.container}>
        {!isWide && (
          <MobileHeader
            name={profile?.name ?? "Toi"}
            city={profile?.city ?? "Cameroun"}
            activeNav={activeNav}
            onNavChange={handleNavChange}
          />
        )}

        {activeNav === "feed" && !charterAck ? (
          <CharterBanner onAccept={() => setCharterAck(true)} />
        ) : null}

        <View style={[styles.layout, isWide && styles.layoutWide]}>
          {isWide && (
            <LeftSidebar
              profile={profile}
              groups={groups}
              onJoin={handleJoin}
              onOpenGroup={(id) => router.push(`/communaute/${id}`)}
              activeNav={activeNav}
              onNavChange={handleNavChange}
            />
          )}

          <View style={styles.center}>
            {activeNav === "feed" ? (
              <Feed
                posts={posts}
                onCompose={() => setComposeOpen(true)}
                onLike={handleLike}
                onSave={handleSave}
                onReportPost={handleReportPost}
                onEventRsvp={handleEventRsvp}
                onAddComment={handleAddComment}
                onLikeComment={handleLikeComment}
                onReportComment={handleReportComment}
                onOpenDoctor={() => router.push("/medecins")}
              />
            ) : (
              <PlaceholderSection
                nav={activeNav}
                groups={groups}
                onJoin={handleJoin}
                onOpenGroup={(id) => router.push(`/communaute/${id}`)}
              />
            )}
          </View>

          {isMedium && (
            <RightSidebar
              members={MOCK_MEMBERS}
              events={MOCK_EVENTS}
              topics={MOCK_TOPICS}
              onOpenDoctor={() => router.push("/medecins")}
            />
          )}
        </View>
      </View>

      <ComposeModal
        visible={composeOpen}
        onClose={() => setComposeOpen(false)}
        onSubmit={handleCreatePost}
        userName={profile?.name ?? "Toi"}
      />
    </Master>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CHARTE
   ═══════════════════════════════════════════════════════════════════ */

function CharterBanner({ onAccept }: { onAccept: () => void }) {
  return (
    <View style={styles.charterBanner}>
      <View style={styles.charterIcon}>
        <Ionicons
          name="shield-checkmark-outline"
          size={18}
          color={colors.primary}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.charterTitle}>Charte de la communauté</Text>
        <Text style={styles.charterText}>
          Ici on partage des expériences, pas des diagnostics. En cas de doute
          ou d’urgence, consulte un professionnel de santé.
        </Text>
      </View>
      <Pressable onPress={onAccept} style={styles.charterBtn}>
        <Text style={styles.charterBtnText}>J’ai compris</Text>
      </Pressable>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SIDEBAR GAUCHE
   ═══════════════════════════════════════════════════════════════════ */

function LeftSidebar({
  profile,
  groups,
  onJoin,
  onOpenGroup,
  activeNav,
  onNavChange,
}: {
  profile: { name?: string; city?: string } | null;
  groups: Group[];
  onJoin: (id: string) => void;
  onOpenGroup: (id: string) => void;
  activeNav: NavKey;
  onNavChange: (k: NavKey) => void;
}) {
  const joinedCount = groups.filter((g) => g.joined).length;

  return (
    <View style={styles.leftSidebar}>
      <View style={styles.panel}>
        <View style={styles.profileBanner} />
        <View style={styles.profileBody}>
          <Image source={{ uri: AVATARS.d }} style={styles.profileAvatar} />
          <View style={styles.profileNameRow}>
            <Text style={styles.profileName} numberOfLines={1}>
              {profile?.name ?? "Toi"}
            </Text>
            <Ionicons
              name="checkmark-circle"
              size={14}
              color={colors.primary}
            />
          </View>
          <View style={styles.profileMetaRow}>
            <Ionicons name="location-outline" size={11} color={colors.muted} />
            <Text style={styles.profileMeta} numberOfLines={1}>
              {profile?.city ?? "Cameroun"}
            </Text>
          </View>
          <View style={styles.profileStats}>
            <ProfileStat label="Posts" value="24" />
            <ProfileStat label="Abonnés" value="156" />
            <ProfileStat label="Groupes" value={String(joinedCount)} />
          </View>
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => onNavChange(item.key)}
                style={({ pressed }) => [
                  styles.navItem,
                  active && styles.navItemActive,
                  pressed && !active && styles.navItemPressed,
                ]}
              >
                <View style={[styles.navIcon, active && styles.navIconActive]}>
                  <Ionicons
                    name={item.icon}
                    size={15}
                    color={active ? colors.accent : colors.inkSoft}
                  />
                </View>
                <Text
                  style={[styles.navLabel, active && styles.navLabelActive]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
                {item.badge ? (
                  <View style={styles.navBadge}>
                    <Text style={styles.navBadgeText}>{item.badge}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Groupes populaires</Text>
        </View>
        <View style={styles.groupList}>
          {groups.map((g) => (
            <View key={g.id} style={styles.groupItem}>
              <Pressable
                onPress={() => onOpenGroup(g.id)}
                style={styles.groupOpen}
                hitSlop={6}
              >
                <View
                  style={[
                    styles.groupIcon,
                    { backgroundColor: `${g.color}18` },
                  ]}
                >
                  <Ionicons name={g.icon} size={15} color={g.color} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.groupName} numberOfLines={1}>
                    {g.name}
                  </Text>
                  <Text style={styles.groupMeta}>
                    {g.members.toLocaleString("fr-FR")} membres
                  </Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => onJoin(g.id)}
                style={({ pressed }) => [
                  styles.groupJoin,
                  g.joined && styles.groupJoinActive,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text
                  style={[
                    styles.groupJoinText,
                    g.joined && styles.groupJoinTextActive,
                  ]}
                >
                  {g.joined ? "✓ Rejoint" : "Rejoindre"}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function ProfileStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.profileStat}>
      <Text style={styles.profileStatValue}>{value}</Text>
      <Text style={styles.profileStatLabel}>{label}</Text>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   FEED
   ═══════════════════════════════════════════════════════════════════ */

function Feed({
  posts,
  onCompose,
  onLike,
  onSave,
  onReportPost,
  onEventRsvp,
  onAddComment,
  onLikeComment,
  onReportComment,
  onOpenDoctor,
}: {
  posts: Post[];
  onCompose: () => void;
  onLike: (id: string) => void;
  onSave: (id: string) => void;
  onReportPost: (id: string) => void;
  onEventRsvp: (id: string) => void;
  onAddComment: (postId: string, text: string, parentId?: string) => void;
  onLikeComment: (postId: string, commentId: string) => void;
  onReportComment: (postId: string, commentId: string) => void;
  onOpenDoctor: () => void;
}) {
  const [tab, setTab] = useState<TabKey>("popular");
  const [openPostId, setOpenPostId] = useState<string | null>(null);

  const tabs: { key: TabKey; label: string; icon: IconName }[] = [
    { key: "popular", label: "Populaires", icon: "flame-outline" },
    { key: "recent", label: "Récents", icon: "time-outline" },
    { key: "my_groups", label: "Mes groupes", icon: "people-outline" },
    { key: "near_me", label: "Près de moi", icon: "location-outline" },
  ];

  const openPost = openPostId
    ? (posts.find((p) => p.id === openPostId) ?? null)
    : null;

  return (
    <View style={styles.feed}>
      <View style={styles.composeBox}>
        <View style={styles.composeTop}>
          <Image source={{ uri: AVATARS.d }} style={styles.composeAvatar} />
          <Pressable onPress={onCompose} style={styles.composeInput}>
            <Text style={styles.composePlaceholder} numberOfLines={1}>
              Partage quelque chose avec la communauté…
            </Text>
          </Pressable>
        </View>
        <View style={styles.composeActions}>
          <View style={styles.composeTools}>
            <ComposeTool
              icon="image-outline"
              label="Photo"
              onPress={onCompose}
            />
            <ComposeTool
              icon="calendar-outline"
              label="Événement"
              onPress={onCompose}
            />
            <ComposeTool
              icon="pricetag-outline"
              label="#Tag"
              onPress={onCompose}
            />
          </View>
          <Pressable
            onPress={onCompose}
            style={({ pressed }) => [
              styles.composeSubmit,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.composeSubmitText}>Publier</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: space.lg }}
      >
        <View style={styles.tabsRow}>
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key)}
                style={({ pressed }) => [
                  styles.tab,
                  active && styles.tabActive,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Ionicons
                  name={t.icon}
                  size={13}
                  color={active ? "#FFFFFF" : colors.inkSoft}
                />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {posts.map((p) => (
        <PostCard
          key={p.id}
          post={p}
          onLike={onLike}
          onSave={onSave}
          onReport={onReportPost}
          onEventRsvp={onEventRsvp}
          onOpenComments={() => setOpenPostId(p.id)}
          onOpenDoctor={onOpenDoctor}
        />
      ))}

      <PostCommentsModal
        post={openPost}
        onClose={() => setOpenPostId(null)}
        onAddComment={onAddComment}
        onLikeComment={onLikeComment}
        onReportComment={onReportComment}
      />
    </View>
  );
}

function ComposeTool({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.composeTool, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name={icon} size={13} color={colors.inkSoft} />
      <Text style={styles.composeToolText}>{label}</Text>
    </Pressable>
  );
}

function PostCard({
  post,
  onLike,
  onSave,
  onReport,
  onEventRsvp,
  onOpenComments,
  onOpenDoctor,
}: {
  post: Post;
  onLike: (id: string) => void;
  onSave: (id: string) => void;
  onReport: (id: string) => void;
  onEventRsvp: (id: string) => void;
  onOpenComments: () => void;
  onOpenDoctor: () => void;
}) {
  return (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Image source={{ uri: post.author.avatar }} style={styles.postAvatar} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={styles.postAuthorRow}>
            <Text style={styles.postAuthorName} numberOfLines={1}>
              {post.author.name}
            </Text>
            {post.author.verified && (
              <Ionicons
                name="checkmark-circle"
                size={12}
                color={colors.primary}
              />
            )}
            {post.author.pro && (
              <View style={styles.proBadge}>
                <Text style={styles.proBadgeText}>Pro</Text>
              </View>
            )}
            {post.group && (
              <View
                style={[
                  styles.postGroupBadge,
                  { backgroundColor: `${post.group.color}18` },
                ]}
              >
                <Text
                  style={[
                    styles.postGroupBadgeText,
                    { color: post.group.color },
                  ]}
                >
                  {post.group.icon} {post.group.name}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.postMetaRow}>
            <Ionicons name="location-outline" size={10} color={colors.muted} />
            <Text style={styles.postMetaText}>{post.author.city}</Text>
            <Text style={styles.postMetaSep}>·</Text>
            <Text style={styles.postMetaText}>{post.timeAgo}</Text>
          </View>
        </View>
        <Pressable
          onPress={() => onReport(post.id)}
          style={styles.postMenu}
          disabled={post.reported}
          accessibilityLabel="Signaler"
        >
          <Ionicons
            name={post.reported ? "flag" : "flag-outline"}
            size={15}
            color={post.reported ? colors.danger : colors.muted}
          />
        </Pressable>
      </View>

      <Text style={styles.postContent}>{post.content}</Text>

      {post.event && (
        <View style={styles.postEventCard}>
          <View style={styles.postEventDate}>
            <Text style={styles.postEventDay}>{post.event.day}</Text>
            <Text style={styles.postEventMonth}>{post.event.month}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.postEventTitle} numberOfLines={2}>
              {post.event.title}
            </Text>
            <View style={styles.postEventMetaRow}>
              <Ionicons
                name="location-outline"
                size={10}
                color={colors.muted}
              />
              <Text style={styles.postEventMeta} numberOfLines={1}>
                {post.event.location}
              </Text>
            </View>
            <View style={styles.postEventMetaRow}>
              <Ionicons name="people-outline" size={10} color={colors.muted} />
              <Text style={styles.postEventMeta}>
                {post.event.attendees}/{post.event.max ?? "∞"} inscrits
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => post.event && onEventRsvp(post.event.id)}
            style={({ pressed }) => [
              styles.postEventRsvp,
              post.event!.attending && styles.postEventRsvpActive,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text
              style={[
                styles.postEventRsvpText,
                post.event!.attending && styles.postEventRsvpTextActive,
              ]}
            >
              {post.event!.attending ? "✓ Inscrit" : "S'inscrire"}
            </Text>
          </Pressable>
        </View>
      )}

      <View style={styles.postFooter}>
        <View style={styles.postReactions}>
          <Text style={styles.postReactionCount}>
            {post.reactions.count} réactions
          </Text>
          <Text style={styles.postMetaSep}>·</Text>
          <Text style={styles.postReactionCount}>
            {post.comments.count} commentaires
          </Text>
        </View>
        <View style={styles.postActions}>
          <PostAction
            icon={post.reactions.liked ? "heart" : "heart-outline"}
            label={post.reactions.liked ? "Aimé" : "J'aime"}
            active={post.reactions.liked}
            onPress={() => onLike(post.id)}
          />
          <PostAction
            icon="chatbubble-outline"
            label="Commenter"
            onPress={onOpenComments}
          />
          <PostAction icon="share-outline" label="Partager" />
          <PostAction
            icon={post.saved ? "bookmark" : "bookmark-outline"}
            label={post.saved ? "Sauvé" : "Sauver"}
            active={!!post.saved}
            onPress={() => onSave(post.id)}
          />
          <PostAction
            icon="people-outline"
            label="Médecin"
            onPress={onOpenDoctor}
          />
        </View>
      </View>
    </View>
  );
}

function PostAction({
  icon,
  label,
  active,
  onPress,
}: {
  icon: IconName;
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.postAction,
        active && styles.postActionActive,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Ionicons
        name={icon}
        size={13}
        color={active ? colors.danger : colors.inkSoft}
      />
      <Text
        style={[styles.postActionText, active && styles.postActionTextActive]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MODALE DE COMMENTAIRES (centrée, champ en haut)
   ═══════════════════════════════════════════════════════════════════ */

function PostCommentsModal({
  post,
  onClose,
  onAddComment,
  onLikeComment,
  onReportComment,
}: {
  post: Post | null;
  onClose: () => void;
  onAddComment: (postId: string, text: string, parentId?: string) => void;
  onLikeComment: (postId: string, commentId: string) => void;
  onReportComment: (postId: string, commentId: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const submit = () => {
    if (!post || !draft.trim()) return;
    onAddComment(post.id, draft.trim(), replyTo ?? undefined);
    setDraft("");
    setReplyTo(null);
  };

  return (
    <Modal
      visible={!!post}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.cmBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.cmCard}>
          {post ? (
            <>
              <View style={styles.cmHeader}>
                <Text style={styles.cmTitle}>Commentaires</Text>
                <Pressable onPress={onClose} style={styles.cmClose} hitSlop={8}>
                  <Ionicons name="close" size={18} color={colors.inkSoft} />
                </Pressable>
              </View>

              <View style={styles.cmPostPreview}>
                <Image
                  source={{ uri: post.author.avatar }}
                  style={styles.cmAvatar}
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.cmPostAuthor} numberOfLines={1}>
                    {post.author.name}
                  </Text>
                  <Text style={styles.cmPostText} numberOfLines={2}>
                    {post.content}
                  </Text>
                </View>
              </View>

              {replyTo ? (
                <View style={styles.cmReplyBanner}>
                  <Text style={styles.cmReplyBannerText}>
                    Réponse à un commentaire
                  </Text>
                  <Pressable onPress={() => setReplyTo(null)}>
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={colors.muted}
                    />
                  </Pressable>
                </View>
              ) : null}

              <View style={styles.cmComposer}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Écris un commentaire…"
                  placeholderTextColor={colors.muted}
                  multiline
                  style={styles.cmInput}
                />
                <Pressable
                  onPress={submit}
                  disabled={!draft.trim()}
                  style={[styles.cmSend, !draft.trim() && styles.cmSendOff]}
                >
                  <Ionicons name="arrow-up" size={18} color="#FFFFFF" />
                </Pressable>
              </View>

              <ScrollView
                style={styles.cmList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {post.comments.items.length === 0 ? (
                  <View style={styles.cmEmpty}>
                    <Ionicons
                      name="chatbubbles-outline"
                      size={26}
                      color={colors.muted}
                    />
                    <Text style={styles.cmEmptyText}>
                      Sois le premier à commenter.
                    </Text>
                  </View>
                ) : (
                  post.comments.items.map((c) => (
                    <CommentItem
                      key={c.id}
                      comment={c}
                      postId={post.id}
                      onLike={onLikeComment}
                      onReport={onReportComment}
                      onReply={(id) => setReplyTo(id)}
                    />
                  ))
                )}
              </ScrollView>
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

function CommentItem({
  comment,
  postId,
  onLike,
  onReport,
  onReply,
  depth = 0,
}: {
  comment: PostComment;
  postId: string;
  onLike: (postId: string, commentId: string) => void;
  onReport: (postId: string, commentId: string) => void;
  onReply: (id: string) => void;
  depth?: number;
}) {
  return (
    <View style={[styles.cmItem, depth > 0 && styles.cmItemReply]}>
      <Image
        source={{ uri: comment.author.avatar }}
        style={styles.cmItemAvatar}
      />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.cmItemHead}>
          <Text style={styles.cmItemAuthor} numberOfLines={1}>
            {comment.author.name}
          </Text>
          {comment.author.verified && (
            <Ionicons
              name="checkmark-circle"
              size={11}
              color={colors.primary}
            />
          )}
          {comment.author.role ? (
            <View style={styles.cmRoleBadge}>
              <Text style={styles.cmRoleBadgeText}>{comment.author.role}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.cmItemText}>{comment.text}</Text>
        <View style={styles.cmItemFooter}>
          <Text style={styles.cmItemMeta}>{comment.timeAgo}</Text>
          <Pressable
            onPress={() => onLike(postId, comment.id)}
            style={styles.cmItemAction}
          >
            <Ionicons
              name={comment.liked ? "heart" : "heart-outline"}
              size={12}
              color={comment.liked ? colors.danger : colors.muted}
            />
            <Text
              style={[
                styles.cmItemMeta,
                comment.liked && { color: colors.danger },
              ]}
            >
              {comment.likes}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onReply(comment.id)}
            style={styles.cmItemAction}
          >
            <Text style={styles.cmItemMeta}>Répondre</Text>
          </Pressable>
          <Pressable
            onPress={() => onReport(postId, comment.id)}
            disabled={comment.reported}
            style={styles.cmItemAction}
          >
            <Ionicons
              name={comment.reported ? "flag" : "flag-outline"}
              size={12}
              color={comment.reported ? colors.danger : colors.muted}
            />
          </Pressable>
        </View>

        {comment.replies?.map((r) => (
          <CommentItem
            key={r.id}
            comment={r}
            postId={postId}
            onLike={onLike}
            onReport={onReport}
            onReply={onReply}
            depth={depth + 1}
          />
        ))}
      </View>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SIDEBAR DROITE
   ═══════════════════════════════════════════════════════════════════ */

function RightSidebar({
  members,
  events,
  topics,
  onOpenDoctor,
}: {
  members: Member[];
  events: EventItem[];
  topics: Topic[];
  onOpenDoctor: () => void;
}) {
  return (
    <View style={styles.rightSidebar}>
      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Actifs maintenant</Text>
          <Text style={styles.panelBadge}>{members.length} en ligne</Text>
        </View>
        <View style={styles.membersGrid}>
          {members.map((m) => (
            <View key={m.id} style={styles.memberItem}>
              <Image source={{ uri: m.avatar }} style={styles.memberAvatar} />
              <View style={styles.memberOnline} />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>À venir</Text>
        </View>
        <View style={styles.sideList}>
          {events.map((e) => (
            <Pressable
              key={e.id}
              style={({ pressed }) => [
                styles.eventItem,
                pressed && { opacity: 0.75 },
              ]}
            >
              <View style={styles.eventDate}>
                <Text style={styles.eventDay}>{e.day}</Text>
                <Text style={styles.eventMonth}>{e.month}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.eventTitle} numberOfLines={2}>
                  {e.title}
                </Text>
                <View style={styles.eventMetaRow}>
                  <Ionicons
                    name="location-outline"
                    size={10}
                    color={colors.muted}
                  />
                  <Text style={styles.eventMeta} numberOfLines={1}>
                    {e.location}
                  </Text>
                </View>
                <View style={styles.eventMetaRow}>
                  <Ionicons
                    name="people-outline"
                    size={10}
                    color={colors.muted}
                  />
                  <Text style={styles.eventMeta}>
                    {e.attendees} participants
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Tendances</Text>
        </View>
        <View style={styles.sideList}>
          {topics.map((t, i) => (
            <Pressable
              key={t.tag}
              style={({ pressed }) => [
                styles.trendItem,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text style={[styles.trendRank, i < 3 && styles.trendRankTop]}>
                {i + 1}
              </Text>
              <Text style={styles.trendTag}>{t.tag}</Text>
              <Text style={styles.trendCount}>{t.posts} posts</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable onPress={onOpenDoctor} style={styles.doctorCta}>
        <Ionicons name="people-outline" size={16} color="#FFFFFF" />
        <Text style={styles.doctorCtaText}>Trouver un médecin</Text>
      </Pressable>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   HEADER MOBILE
   ═══════════════════════════════════════════════════════════════════ */

function MobileHeader({
  name,
  city,
  activeNav,
  onNavChange,
}: {
  name: string;
  city: string;
  activeNav: NavKey;
  onNavChange: (k: NavKey) => void;
}) {
  return (
    <View style={styles.mobileHeader}>
      <View style={styles.mobileProfile}>
        <Image source={{ uri: AVATARS.d }} style={styles.mobileAvatar} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.mobileName} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.mobileCity} numberOfLines={1}>
            {city}
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.mobileNavRow}
      >
        {NAV_ITEMS.map((item) => {
          const active = activeNav === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => onNavChange(item.key)}
              style={[styles.mobilePill, active && styles.mobilePillActive]}
            >
              <Ionicons
                name={item.icon}
                size={13}
                color={active ? "#FFFFFF" : colors.inkSoft}
              />
              <Text
                style={[
                  styles.mobilePillText,
                  active && styles.mobilePillTextActive,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SECTION PLACEHOLDER
   ═══════════════════════════════════════════════════════════════════ */

function PlaceholderSection({
  nav,
  groups,
  onJoin,
  onOpenGroup,
}: {
  nav: NavKey;
  groups: Group[];
  onJoin: (id: string) => void;
  onOpenGroup: (id: string) => void;
}) {
  if (nav === "groups") {
    return (
      <View style={styles.groupsPanel}>
        {groups.map((g) => (
          <View key={g.id} style={styles.groupRow}>
            <Pressable
              onPress={() => onOpenGroup(g.id)}
              style={styles.groupRowOpen}
            >
              <View
                style={[
                  styles.groupRowIcon,
                  { backgroundColor: `${g.color}18` },
                ]}
              >
                <Ionicons name={g.icon} size={18} color={g.color} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.groupRowName}>{g.name}</Text>
                <Text style={styles.groupRowMeta}>
                  {g.members.toLocaleString("fr-FR")} membres
                </Text>
              </View>
            </Pressable>
            <Pressable
              onPress={() => onJoin(g.id)}
              style={[styles.groupJoin, g.joined && styles.groupJoinActive]}
            >
              <Text
                style={[
                  styles.groupJoinText,
                  g.joined && styles.groupJoinTextActive,
                ]}
              >
                {g.joined ? "✓ Rejoint" : "Rejoindre"}
              </Text>
            </Pressable>
          </View>
        ))}
      </View>
    );
  }

  const labels: Record<NavKey, string> = {
    feed: "",
    groups: "Groupes",
    events: "Événements",
    trends: "Tendances",
    saved: "Sauvegardés",
    notifications: "Notifications",
  };

  return (
    <View style={styles.placeholder}>
      <Ionicons name="construct-outline" size={32} color={colors.muted} />
      <Text style={styles.placeholderTitle}>{labels[nav]}</Text>
      <Text style={styles.placeholderText}>
        Cette section sera disponible prochainement.
      </Text>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MODALE COMPOSITION
   ═══════════════════════════════════════════════════════════════════ */

function ComposeModal({
  visible,
  onClose,
  onSubmit,
  userName,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
  userName: string;
}) {
  const [text, setText] = useState("");
  const [type, setType] = useState<"post" | "photo" | "event" | "hashtag">(
    "post",
  );

  const handleSubmit = () => {
    if (!text.trim()) return;
    onSubmit(text.trim());
    setText("");
    setType("post");
  };

  const types: { key: typeof type; label: string; icon: IconName }[] = [
    { key: "post", label: "Post", icon: "chatbubble-outline" },
    { key: "photo", label: "Photo", icon: "image-outline" },
    { key: "event", label: "Événement", icon: "calendar-outline" },
    { key: "hashtag", label: "#Tag", icon: "pricetag-outline" },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <View style={styles.modalCard} onStartShouldSetResponder={() => true}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Nouvelle publication</Text>
            <Pressable onPress={onClose} style={styles.modalClose} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.inkSoft} />
            </Pressable>
          </View>

          <View style={styles.modalAuthor}>
            <Image
              source={{ uri: AVATARS.d }}
              style={styles.modalAuthorAvatar}
            />
            <View>
              <Text style={styles.modalAuthorName}>{userName}</Text>
              <Text style={styles.modalAuthorVis}>🌐 Public</Text>
            </View>
          </View>

          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Quoi de neuf ? Partage tes pensées…"
            placeholderTextColor={colors.muted}
            multiline
            style={styles.modalTextarea}
            autoFocus
          />

          <View style={styles.modalTypes}>
            {types.map((t) => {
              const active = type === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setType(t.key)}
                  style={[
                    styles.modalTypeBtn,
                    active && styles.modalTypeBtnActive,
                  ]}
                >
                  <Ionicons
                    name={t.icon}
                    size={13}
                    color={active ? colors.accent : colors.inkSoft}
                  />
                  <Text
                    style={[
                      styles.modalTypeText,
                      active && styles.modalTypeTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={handleSubmit}
            disabled={!text.trim()}
            style={({ pressed }) => [
              styles.modalSubmit,
              !text.trim() && styles.modalSubmitDisabled,
              pressed && text.trim() && { opacity: 0.9 },
            ]}
          >
            <Ionicons name="paper-plane-outline" size={15} color="#FFFFFF" />
            <Text style={styles.modalSubmitText}>Publier</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════════════════ */

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1400,
    alignSelf: "center",
    paddingTop: space.sm,
  },

  /* Layout */
  layout: { flexDirection: "column", gap: space.lg },
  layoutWide: { flexDirection: "row", alignItems: "flex-start" },
  leftSidebar: { width: 260, gap: space.md },
  center: { flex: 1, minWidth: 0 },
  rightSidebar: { width: 280, gap: space.md },

  /* Panels */
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    overflow: "hidden",
    ...shadow.soft,
  },
  panelHeader: {
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  panelTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.muted,
    textTransform: "uppercase",
  },
  panelBadge: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 10,
    color: colors.calm,
  },

  /* Charte */
  charterBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: space.md,
    marginBottom: space.md,
  },
  charterIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  charterTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.ink,
  },
  charterText: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    lineHeight: 17,
    marginTop: 2,
  },
  charterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  charterBtnText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
  },

  /* Profil */
  profileBanner: { height: 68, backgroundColor: colors.primary },
  profileBody: {
    paddingTop: space.lg,
    paddingBottom: space.md,
    paddingHorizontal: space.md,
    alignItems: "center",
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: colors.surface,
    marginTop: -32,
    marginBottom: space.sm,
  },
  profileNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: "100%",
  },
  profileName: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 14,
    color: colors.ink,
    flexShrink: 1,
  },
  profileMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  profileMeta: { ...font.small, fontSize: 11, color: colors.muted },
  profileStats: {
    flexDirection: "row",
    marginTop: space.md,
    width: "100%",
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  profileStat: { flex: 1, alignItems: "center" },
  profileStatValue: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 14,
    color: colors.ink,
  },
  profileStatLabel: {
    fontFamily: "Comfortaa_500Medium",
    fontSize: 9,
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginTop: 2,
  },

  /* Navigation */
  navList: { paddingVertical: space.sm, paddingHorizontal: space.sm, gap: 2 },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    borderRadius: radius.sm,
  },
  navItemActive: { backgroundColor: colors.primarySoft },
  navItemPressed: { backgroundColor: colors.sandDeep },
  navIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
  },
  navIconActive: { backgroundColor: colors.accentSoft },
  navLabel: {
    flex: 1,
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 13,
    color: colors.inkSoft,
  },
  navLabelActive: { color: colors.ink },
  navBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: colors.dangerSoft,
  },
  navBadgeText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 10,
    color: colors.danger,
  },

  /* Groupes */
  groupList: { padding: space.sm, gap: space.xs },
  groupItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    borderRadius: radius.sm,
  },
  groupOpen: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  groupIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  groupName: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 13,
    color: colors.ink,
  },
  groupMeta: { ...font.small, fontSize: 11, color: colors.muted, marginTop: 1 },
  groupJoin: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.accentSoft,
  },
  groupJoinActive: { backgroundColor: colors.primarySoft },
  groupJoinText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 10,
    color: colors.accent,
  },
  groupJoinTextActive: { color: colors.primary },

  /* Compose box */
  composeBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.md,
    marginBottom: space.md,
    ...shadow.soft,
  },
  composeTop: { flexDirection: "row", alignItems: "center", gap: space.sm },
  composeAvatar: { width: 38, height: 38, borderRadius: 19 },
  composeInput: {
    flex: 1,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    backgroundColor: colors.sand,
    borderRadius: 999,
  },
  composePlaceholder: { ...font.small, fontSize: 13, color: colors.muted },
  composeActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: space.sm,
    gap: space.sm,
  },
  composeTools: { flexDirection: "row", gap: space.xs, flex: 1 },
  composeTool: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
  },
  composeToolText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 11,
    color: colors.inkSoft,
  },
  composeSubmit: {
    paddingVertical: 8,
    paddingHorizontal: space.md,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  composeSubmitText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: "#FFFFFF",
  },

  /* Tabs */
  tabsRow: { flexDirection: "row", gap: space.xs, paddingVertical: 2 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: space.md,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 12,
    color: colors.inkSoft,
  },
  tabTextActive: { color: "#FFFFFF" },

  /* Post */
  postCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    marginBottom: space.md,
    overflow: "hidden",
    ...shadow.soft,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: space.sm,
    padding: space.md,
    paddingBottom: space.sm,
  },
  postAvatar: { width: 42, height: 42, borderRadius: 21 },
  postAuthorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  postAuthorName: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.ink,
  },
  proBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  proBadgeText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 9,
    color: "#FFFFFF",
  },
  postGroupBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    marginLeft: 2,
  },
  postGroupBadgeText: { fontFamily: "Comfortaa_600SemiBold", fontSize: 10 },
  postMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  postMetaText: { ...font.small, fontSize: 11, color: colors.muted },
  postMetaSep: { fontSize: 11, color: colors.muted, opacity: 0.6 },
  postMenu: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  postContent: {
    ...font.body,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 20,
    paddingHorizontal: space.md,
    paddingBottom: space.md,
  },

  /* Event card */
  postEventCard: {
    marginHorizontal: space.md,
    marginBottom: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accentSoft,
    backgroundColor: colors.accentSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
  },
  postEventDate: {
    width: 46,
    paddingVertical: space.sm,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  postEventDay: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 18,
    color: "#FFFFFF",
    lineHeight: 22,
  },
  postEventMonth: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 9,
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 0.6,
  },
  postEventTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.ink,
  },
  postEventMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  postEventMeta: {
    ...font.small,
    fontSize: 11,
    color: colors.inkSoft,
    flexShrink: 1,
  },
  postEventRsvp: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  postEventRsvpActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  postEventRsvpText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 11,
    color: colors.accent,
  },
  postEventRsvpTextActive: { color: "#FFFFFF" },

  /* Footer */
  postFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    gap: space.sm,
  },
  postReactions: { flexDirection: "row", alignItems: "center", gap: 6 },
  postReactionCount: { ...font.small, fontSize: 11, color: colors.muted },
  postActions: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
  postAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  postActionActive: {
    borderColor: colors.dangerSoft,
    backgroundColor: colors.dangerSoft,
  },
  postActionText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 11,
    color: colors.inkSoft,
  },
  postActionTextActive: { color: colors.danger },

  /* Commentaires : modale centrée, champ en haut */
  cmBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 30, 30, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: space.lg,
  },
  cmCard: {
    width: "100%",
    maxWidth: 600,
    maxHeight: "80%",
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.sm,
    ...shadow.card,
  },
  cmHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space.xs,
  },
  cmTitle: { fontFamily: "Comfortaa_700Bold", fontSize: 15, color: colors.ink },
  cmClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
  },
  cmPostPreview: {
    flexDirection: "row",
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.sand,
  },
  cmAvatar: { width: 36, height: 36, borderRadius: 18 },
  cmPostAuthor: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.ink,
  },
  cmPostText: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
    lineHeight: 17,
  },

  cmReplyBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.accentSoft,
  },
  cmReplyBannerText: { ...font.small, fontSize: 11, color: colors.accent },

  cmComposer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: space.sm,
    padding: 8,
    paddingLeft: space.md,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.sand,
  },
  cmInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    fontSize: 13,
    color: colors.ink,
    paddingVertical: 8,
  },
  cmSend: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  cmSendOff: { opacity: 0.35 },

  cmList: { flexGrow: 0, maxHeight: 320 },
  cmEmpty: { alignItems: "center", gap: space.sm, paddingVertical: space.xl },
  cmEmptyText: { ...font.small, fontSize: 12, color: colors.muted },

  cmItem: { flexDirection: "row", gap: space.sm, paddingVertical: space.sm },
  cmItemReply: { marginLeft: space.lg, marginTop: space.xs },
  cmItemAvatar: { width: 32, height: 32, borderRadius: 16 },
  cmItemHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  cmItemAuthor: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.ink,
  },
  cmRoleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  cmRoleBadgeText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 9,
    color: colors.primary,
  },
  cmItemText: {
    ...font.small,
    fontSize: 12,
    color: colors.inkSoft,
    lineHeight: 18,
    marginTop: 2,
  },
  cmItemFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    marginTop: 4,
  },
  cmItemMeta: { ...font.small, fontSize: 11, color: colors.muted },
  cmItemAction: { flexDirection: "row", alignItems: "center", gap: 4 },

  /* Right sidebar */
  membersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: space.sm,
    gap: space.xs,
  },
  memberItem: { position: "relative", width: "23%", aspectRatio: 1 },
  memberAvatar: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  memberOnline: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.calm,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  sideList: { padding: space.sm, gap: space.sm },
  eventItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  eventDate: {
    width: 40,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: colors.danger,
    alignItems: "center",
  },
  eventDay: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
    lineHeight: 18,
  },
  eventMonth: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 8,
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 0.5,
  },
  eventTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.ink,
    lineHeight: 16,
  },
  eventMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  eventMeta: {
    ...font.small,
    fontSize: 10,
    color: colors.muted,
    flexShrink: 1,
  },
  trendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingVertical: 6,
    paddingHorizontal: space.sm,
    borderRadius: radius.sm,
  },
  trendRank: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.muted,
    width: 16,
  },
  trendRankTop: { color: colors.accent },
  trendTag: {
    flex: 1,
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: colors.accent,
  },
  trendCount: { ...font.small, fontSize: 10, color: colors.muted },
  doctorCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  doctorCtaText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 12,
    color: "#FFFFFF",
  },

  /* Header mobile */
  mobileHeader: { marginBottom: space.lg, gap: space.md },
  mobileProfile: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    padding: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  mobileAvatar: { width: 40, height: 40, borderRadius: 20 },
  mobileName: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.ink,
  },
  mobileCity: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },
  mobileNavRow: { gap: space.xs },
  mobilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: space.md,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  mobilePillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  mobilePillText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 11,
    color: colors.inkSoft,
  },
  mobilePillTextActive: { color: "#FFFFFF" },

  /* Placeholder */
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: space.xxxl,
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  placeholderTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 16,
    color: colors.ink,
  },
  placeholderText: { ...font.small, fontSize: 13, color: colors.muted },

  /* Groups panel */
  groupsPanel: {
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.md,
  },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingVertical: space.sm,
  },
  groupRowOpen: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  groupRowIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  groupRowName: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 14,
    color: colors.ink,
  },
  groupRowMeta: {
    ...font.small,
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },

  /* Modal compose */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 30, 30, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: space.md,
  },
  modalCard: {
    width: "100%",
    maxWidth: 540,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.md,
    ...shadow.card,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 16,
    color: colors.ink,
  },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
  },
  modalAuthor: { flexDirection: "row", alignItems: "center", gap: space.sm },
  modalAuthorAvatar: { width: 40, height: 40, borderRadius: 20 },
  modalAuthorName: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 13,
    color: colors.ink,
  },
  modalAuthorVis: {
    ...font.small,
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },
  modalTextarea: {
    ...font.body,
    fontSize: 14,
    color: colors.ink,
    minHeight: 120,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.sand,
    textAlignVertical: "top",
  },
  modalTypes: { flexDirection: "row", gap: space.xs },
  modalTypeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: space.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  modalTypeBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  modalTypeText: {
    fontFamily: "Comfortaa_600SemiBold",
    fontSize: 11,
    color: colors.inkSoft,
  },
  modalTypeTextActive: { color: colors.accent },
  modalSubmit: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  modalSubmitDisabled: { opacity: 0.4 },
  modalSubmitText: {
    fontFamily: "Comfortaa_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },
});
