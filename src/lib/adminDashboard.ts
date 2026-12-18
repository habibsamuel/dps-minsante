import type { Href } from 'expo-router';

import type { IconName } from './navigation';

export type AdminItem = {
  key: string;
  label: string;
  hint: string;
  icon: IconName;
  href: Href;
  exact?: boolean;
};

export const ADMIN_ITEMS: AdminItem[] = [
  {
    key: 'admin-home',
    label: 'Validation des comptes',
    hint: 'Comptes pros en attente DPS',
    icon: 'shield-checkmark',
    href: '/admin',
    exact: true,
  },
  {
    key: 'admin-articles',
    label: 'Articles',
    hint: 'Publier et modérer le contenu',
    icon: 'newspaper',
    href: '/admin/articles',
  },
  {
    key: 'admin-events',
    label: 'Événements',
    hint: 'Publier et gérer les événements DPS',
    icon: 'calendar',
    href: '/admin/events',
  },
  {
    key: 'admin-stats',
    label: 'Statistiques',
    hint: 'Vue d’ensemble de la plateforme',
    icon: 'bar-chart',
    href: '/admin/stats',
  },
  {
    key: 'community',
    label: 'Communauté',
    hint: 'Voir la communauté',
    icon: 'chatbubbles',
    href: '/communaute',
  },
  {
    key: 'profile',
    label: 'Mon profil',
    hint: 'Compte et confidentialité',
    icon: 'person',
    href: '/profil',
  },
];

export const ADMIN_ROLE_LABEL = 'Administrateur';

export function isAdminItemActive(item: AdminItem, pathname: string): boolean {
  if (typeof item.href !== 'string') return false;
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}