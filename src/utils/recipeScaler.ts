import { Recipe } from '@/types/recipe';

interface ScaledRecipe extends Recipe {
  ingredients: string[];
}

/** Format a scaled amount without trailing zeros: 4 → "4", 1.5 → "1.5", 0.25 → "0.25". */
const formatAmount = (value: number): string => {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(parseFloat(rounded.toFixed(2)));
};

/**
 * Parse a leading quantity from an ingredient string. Handles whole numbers,
 * decimals, simple fractions ("1/2") and mixed numbers ("1 1/2"). Returns the
 * numeric value and the exact text matched, or null when the line has no
 * leading quantity (e.g. "salt to taste").
 */
const parseLeadingQuantity = (text: string): { value: number; matched: string } | null => {
  const mixed = text.match(/^\s*(\d+)\s+(\d+)\/(\d+)/); // "1 1/2"
  if (mixed) {
    const [matched, whole, num, den] = mixed;
    return { value: parseInt(whole, 10) + parseInt(num, 10) / parseInt(den, 10), matched };
  }
  const fraction = text.match(/^\s*(\d+)\/(\d+)/); // "1/2"
  if (fraction) {
    const [matched, num, den] = fraction;
    return { value: parseInt(num, 10) / parseInt(den, 10), matched };
  }
  const decimal = text.match(/^\s*(\d+(?:\.\d+)?)/); // "2" or "1.5"
  if (decimal) {
    return { value: parseFloat(decimal[1]), matched: decimal[0] };
  }
  return null;
};

/**
 * Scale an ingredient list to a new serving count. The leading quantity is
 * multiplied by the scale factor and the unit is preserved; lines without a
 * leading number are left untouched. Times are intentionally not scaled —
 * cooking time does not grow linearly with quantity.
 */
export const scaleRecipe = (recipe: Recipe, targetServings: number): ScaledRecipe => {
  const scaleFactor = recipe.servings > 0 ? targetServings / recipe.servings : 1;

  const scaledIngredients = recipe.ingredients.map((ingredient) => {
    if (scaleFactor === 1) return ingredient;
    const parsed = parseLeadingQuantity(ingredient);
    if (!parsed) return ingredient;

    const scaled = formatAmount(parsed.value * scaleFactor);
    const trailing = ingredient.slice(parsed.matched.length);
    const leadingWhitespace = ingredient.match(/^\s*/)?.[0] ?? '';
    return `${leadingWhitespace}${scaled}${trailing}`;
  });

  return {
    ...recipe,
    ingredients: scaledIngredients,
    servings: targetServings,
  };
};

/** Format minutes into a compact human string: 45 → "45m", 90 → "1h 30m". */
export const formatTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};
