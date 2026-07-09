import {
  Recipe,
  RecipeApiResponse,
  RecipeSearchParams,
  RecipeSortField,
} from '@/types/recipe';
import { demoRecipes } from '@/data/demoRecipes';

/**
 * Local-first recipe store.
 *
 * Recipes the user saves or imports are persisted to localStorage; the curated
 * demo recipes seed the library so the app is useful on first launch and keeps
 * working when the remote backend is unreachable. Deleting a demo recipe
 * writes a tombstone so it stays deleted across reloads.
 */

const RECIPES_KEY = 'cookjourney.recipes.v1';
const TOMBSTONES_KEY = 'cookjourney.deleted.v1';

type Listener = () => void;
const listeners = new Set<Listener>();

export const subscribeToStore = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const notify = () => listeners.forEach((l) => l());

const readJson = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key: string, value: unknown) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — the in-memory session still works.
  }
};

const getUserRecipes = (): Recipe[] => readJson<Recipe[]>(RECIPES_KEY, []);
const getTombstones = (): string[] => readJson<string[]>(TOMBSTONES_KEY, []);

export const getAllRecipes = (): Recipe[] => {
  const tombstones = new Set(getTombstones());
  const user = getUserRecipes().filter((r) => !tombstones.has(r.id));
  const userIds = new Set(user.map((r) => r.id));
  const demos = demoRecipes.filter(
    (r) => !tombstones.has(r.id) && !userIds.has(r.id),
  );
  return [...user, ...demos];
};

export const getRecipeById = (id: string): Recipe | undefined =>
  getAllRecipes().find((r) => r.id === id);

export const saveRecipe = (recipe: Recipe): Recipe => {
  const now = new Date().toISOString();
  const stored: Recipe = {
    ...recipe,
    id: recipe.id || `local-${crypto.randomUUID()}`,
    createdAt: recipe.createdAt || now,
    updatedAt: now,
  };
  const others = getUserRecipes().filter((r) => r.id !== stored.id);
  writeJson(RECIPES_KEY, [stored, ...others]);
  // Saving un-deletes a recipe with the same id.
  writeJson(TOMBSTONES_KEY, getTombstones().filter((id) => id !== stored.id));
  notify();
  return stored;
};

export const removeRecipe = (id: string): void => {
  writeJson(RECIPES_KEY, getUserRecipes().filter((r) => r.id !== id));
  const tombstones = getTombstones();
  if (!tombstones.includes(id)) {
    writeJson(TOMBSTONES_KEY, [...tombstones, id]);
  }
  notify();
};

const difficultyRank: Record<string, number> = { easy: 0, medium: 1, hard: 2 };

const compareBy = (field: RecipeSortField, a: Recipe, b: Recipe): number => {
  switch (field) {
    case 'title':
      return a.title.localeCompare(b.title);
    case 'prepTime':
      return a.prepTime - b.prepTime;
    case 'cookTime':
      return a.cookTime - b.cookTime;
    case 'difficulty':
      return (difficultyRank[a.difficulty] ?? 1) - (difficultyRank[b.difficulty] ?? 1);
    case 'updatedAt':
      return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    case 'createdAt':
    default:
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  }
};

const matchesQuery = (recipe: Recipe, query: string): boolean => {
  const q = query.toLowerCase();
  return (
    recipe.title.toLowerCase().includes(q) ||
    recipe.description.toLowerCase().includes(q) ||
    (recipe.cuisine ?? '').toLowerCase().includes(q) ||
    (recipe.category ?? '').toLowerCase().includes(q) ||
    recipe.tags.some((t) => t.toLowerCase().includes(q)) ||
    recipe.ingredients.some((i) => i.toLowerCase().includes(q))
  );
};

export const queryRecipes = (params: RecipeSearchParams = {}): RecipeApiResponse => {
  const {
    query,
    cuisine,
    category,
    difficulty,
    dietaryRestrictions,
    maxPrepTime,
    maxCookTime,
    maxTotalTime,
    tags,
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = params;

  let results = getAllRecipes();

  if (query?.trim()) results = results.filter((r) => matchesQuery(r, query.trim()));
  if (cuisine) results = results.filter((r) => (r.cuisine ?? '').toLowerCase() === cuisine.toLowerCase());
  if (category) results = results.filter((r) => (r.category ?? '').toLowerCase() === category.toLowerCase());
  if (difficulty) results = results.filter((r) => r.difficulty === difficulty);
  if (maxPrepTime != null) results = results.filter((r) => r.prepTime <= maxPrepTime);
  if (maxCookTime != null) results = results.filter((r) => r.cookTime <= maxCookTime);
  if (maxTotalTime != null) results = results.filter((r) => r.prepTime + r.cookTime <= maxTotalTime);
  if (dietaryRestrictions?.length) {
    results = results.filter((r) =>
      dietaryRestrictions.every((d) =>
        (r.dietaryRestrictions ?? []).some((x) => x.toLowerCase() === d.toLowerCase()),
      ),
    );
  }
  if (tags?.length) {
    results = results.filter((r) =>
      tags.some((t) => r.tags.some((x) => x.toLowerCase() === t.toLowerCase())),
    );
  }

  results = [...results].sort((a, b) => {
    const cmp = compareBy(sortBy, a, b);
    return sortOrder === 'asc' ? cmp : -cmp;
  });

  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    data: results.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages,
  };
};

/** Distinct values across the library, for building filter UIs. */
export const getFilterOptions = () => {
  const recipes = getAllRecipes();
  const distinct = (values: (string | undefined)[]) =>
    [...new Set(values.filter((v): v is string => !!v))].sort();
  return {
    cuisines: distinct(recipes.map((r) => r.cuisine)),
    categories: distinct(recipes.map((r) => r.category)),
    tags: distinct(recipes.flatMap((r) => r.tags)),
    dietaryRestrictions: distinct(recipes.flatMap((r) => r.dietaryRestrictions ?? [])),
  };
};
