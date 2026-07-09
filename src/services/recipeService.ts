// Aggregated recipe API surface. Prefer importing from the specific service;
// this module exists for callers that want a single entry point.
export {
  fetchRecipes,
  fetchRecipeById,
  createRecipe,
  deleteRecipe,
} from './recipeApiService';
export {
  extractRecipeFromUrl,
  enhanceRecipeWithFreeModel,
} from './recipeExtractionService';
export {
  getFavoriteRecipes,
  getFavoriteIds,
  isFavorite,
  toggleFavorite,
} from './favoriteService';
export { mapToRecipe } from '@/utils/recipeMappers';
