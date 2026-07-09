import { Recipe } from '@/types/recipe';
import { supabase } from '@/integrations/supabase/client';
import { mapToRecipe } from '@/utils/recipeMappers';
import { formatRecipeTitle } from '@/utils/recipeDataUtils';
import { saveRecipe } from './recipeStore';

export interface ExtractionResponse {
  data: Recipe;
  method?: string;
  confidence?: number;
}

interface EdgeFunctionResult {
  status?: string;
  message?: string;
  data?: Record<string, unknown>;
  method?: string;
  confidence?: number;
}

const invokeEdgeFunction = async (
  functionName: string,
  body: Record<string, unknown>,
): Promise<EdgeFunctionResult> => {
  const { data, error } = await supabase.functions.invoke<EdgeFunctionResult>(functionName, {
    body,
  });

  if (error) {
    throw new Error(
      error.message ||
        'The recipe service is unreachable. Check your connection and try again.',
    );
  }
  if (!data || data.status === 'error') {
    throw new Error(data?.message || 'The recipe could not be extracted from that URL.');
  }
  return data;
};

const finalizeRecipe = (raw: Record<string, unknown>, sourceUrl: string, method?: string): Recipe => {
  const recipe = mapToRecipe({ ...raw, sourceUrl: raw.source_url ?? sourceUrl, method });
  recipe.title = formatRecipeTitle(recipe.title);
  // Persist locally so the import survives reloads even if the backend write failed.
  return saveRecipe(recipe);
};

/** Extract a structured recipe from a web or Instagram URL. */
export const extractRecipeFromUrl = async (url: string): Promise<ExtractionResponse> => {
  const result = await invokeEdgeFunction('instagram-recipe-extractor', { url });
  if (!result.data) {
    throw new Error('No recipe was found at that URL. Try the AI-enhanced option.');
  }
  const recipe = finalizeRecipe(result.data, url, result.method);
  return { data: recipe, method: result.method, confidence: result.confidence };
};

/** Extract with the AI-assisted generator, for pages that defeat the parser. */
export const enhanceRecipeWithFreeModel = async (url: string): Promise<ExtractionResponse> => {
  const { data: userData } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
  const result = await invokeEdgeFunction('free-model-recipe-generator', {
    url,
    userId: userData?.user?.id ?? 'anonymous',
  });
  if (!result.data) {
    throw new Error('The AI could not build a recipe from that URL.');
  }
  const recipe = finalizeRecipe(result.data, url, result.method ?? 'ai-enhanced');
  return { data: recipe, method: result.method ?? 'ai-enhanced', confidence: result.confidence };
};
