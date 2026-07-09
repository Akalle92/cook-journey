import { Recipe } from '@/types/recipe';
import { getAllRecipes } from './recipeStore';

/**
 * Favorites live in localStorage so they work instantly for guests and
 * signed-in users alike. Keys are scoped per user id so accounts on a shared
 * device don't see each other's hearts.
 */

const baseKey = 'cookjourney.favorites.v1';
let currentUserId: string | null = null;

type Listener = () => void;
const listeners = new Set<Listener>();

export const subscribeToFavorites = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const notify = () => listeners.forEach((l) => l());

export const setFavoritesUser = (userId: string | null) => {
  if (currentUserId !== userId) {
    currentUserId = userId;
    notify();
  }
};

const storageKey = () => (currentUserId ? `${baseKey}.${currentUserId}` : baseKey);

export const getFavoriteIds = (): string[] => {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(storageKey());
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

const writeFavoriteIds = (ids: string[]) => {
  try {
    window.localStorage.setItem(storageKey(), JSON.stringify(ids));
  } catch {
    // Storage unavailable — favorites just won't persist this session.
  }
  notify();
};

export const isFavorite = (recipeId: string): boolean =>
  getFavoriteIds().includes(recipeId);

/** Returns the new favorite state for the recipe. */
export const toggleFavorite = (recipeId: string): boolean => {
  const ids = getFavoriteIds();
  if (ids.includes(recipeId)) {
    writeFavoriteIds(ids.filter((id) => id !== recipeId));
    return false;
  }
  writeFavoriteIds([recipeId, ...ids]);
  return true;
};

export const getFavoriteRecipes = (): Recipe[] => {
  const ids = getFavoriteIds();
  const order = new Map(ids.map((id, i) => [id, i]));
  return getAllRecipes()
    .filter((r) => order.has(r.id))
    .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
};
