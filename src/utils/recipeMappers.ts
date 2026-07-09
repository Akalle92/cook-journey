import { Difficulty, Recipe } from '@/types/recipe';
import { extractFirstImageUrl } from './imageUtils';
import {
  extractFirstValue,
  determineDifficulty,
  parseTimeValue,
  normalizeIngredient,
  normalizeInstruction,
  decodeHtmlEntities,
} from './recipeDataUtils';

/* eslint-disable @typescript-eslint/no-explicit-any */

const toStringArray = (value: unknown, normalize: (s: string) => string, splitter: RegExp): string[] => {
  if (Array.isArray(value)) {
    return value.map((v) => normalize(String(v))).filter(Boolean);
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => normalize(String(v))).filter(Boolean);
      }
    } catch {
      // Not JSON — fall through to splitting.
    }
    const parts = value.split(splitter).filter((p) => p && p.trim().length > 0);
    return (parts.length > 0 ? parts : [value]).map(normalize).filter(Boolean);
  }
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>)
      .map((v) => normalize(String(v)))
      .filter(Boolean);
  }
  return [];
};

const toMinutes = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value));
  const parsed = parseTimeValue(value as string);
  const match = String(parsed ?? '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

const normalizeDifficulty = (value: unknown): Difficulty => {
  const v = String(value ?? '').toLowerCase();
  if (v === 'easy' || v === 'medium' || v === 'hard') return v;
  return 'medium';
};

/**
 * Convert a raw recipe record (Supabase row or extraction payload, both of
 * which vary in shape and casing) into the canonical Recipe type.
 */
export const mapToRecipe = (item: any): Recipe => {
  const ingredients = toStringArray(item.ingredients, normalizeIngredient, /\n|•|\*|\d+\.|,/);
  const instructions = toStringArray(item.instructions, normalizeInstruction, /\n|(?:\d+\.)|(?:Step \d+:)/);

  let category = extractFirstValue(item.category) || extractFirstValue(item.meal_type) || '';
  if (category) {
    category = decodeHtmlEntities(category);
    category = category.charAt(0).toUpperCase() + category.slice(1);
  }

  const prepTime = toMinutes(item.prep_time ?? item.prepTime);
  const cookTime = toMinutes(item.cook_time ?? item.cookTime);

  const rawDifficulty = item.difficulty ?? item.difficulty_level;
  const difficulty = rawDifficulty
    ? normalizeDifficulty(rawDifficulty)
    : normalizeDifficulty(
        determineDifficulty(prepTime, ingredients, instructions, rawDifficulty),
      );

  let confidence: number | null = null;
  if (item.confidence != null) {
    confidence = parseFloat(item.confidence);
  } else if (Array.isArray(item.extractionResults)) {
    const successful = item.extractionResults.find((m: any) => m.success && m.confidence);
    if (successful) confidence = successful.confidence;
  }

  const now = new Date().toISOString();

  return {
    id: String(item.id ?? `local-${crypto.randomUUID()}`),
    title: decodeHtmlEntities(item.title || 'Untitled Recipe'),
    description: decodeHtmlEntities(item.description || ''),
    imageUrl: extractFirstImageUrl(item.image_url || item.imageUrl || item.image) || undefined,
    category: category || undefined,
    cuisine: extractFirstValue(item.cuisine) || undefined,
    prepTime,
    cookTime,
    servings: Number(item.servings) > 0 ? Number(item.servings) : 4,
    difficulty,
    calories: item.calories != null ? Number(item.calories) : null,
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
    dietaryRestrictions: Array.isArray(item.dietary_restrictions ?? item.dietaryRestrictions)
      ? (item.dietary_restrictions ?? item.dietaryRestrictions).map(String)
      : [],
    ingredients,
    instructions,
    sourceUrl: item.source_url || item.sourceUrl || undefined,
    createdAt: item.created_at || item.createdAt || now,
    updatedAt: item.updated_at || item.updatedAt || now,
    confidence,
    method: item.method || undefined,
  };
};
