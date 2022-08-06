import { atom } from 'jotai';

/**
 * Authed User state
 */
export const userState = atom<User|null>(null);
/**
 * Authed User guilds state
 */
export const userGuilds = atom<PartialGuild[]>([]);

/**
 * Current page in dashboard
 */
export const currentPageDashboard = atom<string>('');

/**
 * `/dashboard` | guild list fetch complete state
 */
export const guildListFetchState = atom(false);

/**
 * `/dashboard/:guildId` | sidebar open state
 */
export const sidebarOpen = atom(true);