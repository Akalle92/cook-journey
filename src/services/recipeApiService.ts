import { Recipe, RecipeApiResponse, RecipeSearchParams } from '@/types/recipe';
import { supabase } from '@/integrations/supabase/client';
import { mapToRecipe } from '@/utils/recipeMappers';
import {
  queryRecipes,
  getRecipeById as getLocalRecipeById,
  saveRecipe as saveLocalRecipe,
  removeRecipe as removeLocalRecipe,
} from './recipeStore';

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const REMOTE_TIMEOUT_MS = 4000;

/**
 * Remembers whether the Supabase backend answered recently so a dead backend
 * costs one slow request per session instead of one per query.
 */
let remoteHealthy: boolean | null = null;

const withTimeout = async <T>(promise: PromiseLike<T>): Promise<T> => {
  return await Promise.race([
    Promise.resolve(promise),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new ApiError('Backend timed out', 'TIMEOUT')), REMOTE_TIMEOUT_MS),
    ),
  ]);
};

const sortColumn: Record<string, string> = {
  title: 'title',
  prepTime: 'prep_time',
  cookTime: 'cook_time',
  difficulty: 'difficulty_level',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

const fetchRemoteRecipes = async (params: RecipeSearchParams): Promise<RecipeApiResponse> => {
  const page = params.page ?? 1;
  const limit = params.limit ?? 12;
  const from = (page - 1) * limit;

  let query = supabase
    .from('recipes')
    .select('*', { count: 'exact' })
    .is('deleted_at', null);

  if (params.query?.trim()) {
    const q = params.query.trim().replace(/[%,()]/g, ' ');
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%,cuisine.ilike.%${q}%`);
  }
  if (params.cuisine) query = query.ilike('cuisine', params.cuisine);
  if (params.category) query = query.ilike('category', params.category);
  if (params.difficulty) query = query.eq('difficulty_level', params.difficulty);
  if (params.maxPrepTime != null) query = query.lte('prep_time', params.maxPrepTime);
  if (params.maxCookTime != null) query = query.lte('cook_time', params.maxCookTime);
  if (params.tags?.length) query = query.overlaps('tags', params.tags);

  query = query
    .order(sortColumn[params.sortBy ?? 'createdAt'] ?? 'created_at', {
      ascending: params.sortOrder === 'asc',
    })
    .range(from, from + limit - 1);

  const { data, error, count } = await withTimeout(query);
  if (error) throw new ApiError(error.message, 'FETCH_ERROR', error);

  const total = count ?? data?.length ?? 0;
  return {
    data: (data ?? []).map(mapToRecipe),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
};

/**
 * Fetch recipes: from Supabase when it is configured and reachable, otherwise
 * from the local library. A remote result with an empty first page also falls
 * back locally so a fresh backend still shows the starter recipes.
 */
export const fetchRecipes = async (params: RecipeSearchParams = {}): Promise<RecipeApiResponse> => {
  if (remoteHealthy !== false) {
    try {
      const remote = await fetchRemoteRecipes(params);
      remoteHealthy = true;
      if (remote.total > 0) return remote;
    } catch {
      remoteHealthy = false;
    }
  }
  return queryRecipes(params);
};

export const fetchRecipeById = async (id: string): Promise<Recipe> => {
  const local = getLocalRecipeById(id);
  if (local) return local;

  if (remoteHealthy !== false) {
    try {
      const { data, error } = await withTimeout(
        supabase.from('recipes').select('*').eq('id', id).maybeSingle(),
      );
      remoteHealthy = true;
      if (error) throw new ApiError(error.message, 'FETCH_ERROR', error);
      if (data) return mapToRecipe(data);
    } catch {
      remoteHealthy = false;
    }
  }
  throw new ApiError('Recipe not found', 'NOT_FOUND');
};

export const createRecipe = async (recipe: Omit<Recipe, 'id'> & { id?: string }): Promise<Recipe> => {
  const saved = saveLocalRecipe(recipe as Recipe);

  if (remoteHealthy !== false) {
    try {
      await withTimeout(
        supabase.from('recipes').insert({
          title: saved.title,
          description: saved.description,
          ingredients: saved.ingredients,
          instructions: saved.instructions,
          prep_time: saved.prepTime,
          cook_time: saved.cookTime,
          servings: saved.servings,
          difficulty_level: saved.difficulty,
          cuisine: saved.cuisine ?? null,
          category: saved.category ?? null,
          tags: saved.tags,
          image_url: saved.imageUrl ?? null,
          source_url: saved.sourceUrl ?? null,
        }),
      );
      remoteHealthy = true;
    } catch {
      remoteHealthy = false;
    }
  }
  return saved;
};

export const deleteRecipe = async (id: string): Promise<void> => {
  removeLocalRecipe(id);

  if (remoteHealthy !== false && !id.startsWith('demo-') && !id.startsWith('local-')) {
    try {
      await withTimeout(
        supabase.from('recipes').update({ deleted_at: new Date().toISOString() }).eq('id', id),
      );
      remoteHealthy = true;
    } catch {
      remoteHealthy = false;
    }
  }
};
