export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  /** Preparation time in minutes */
  prepTime: number;
  /** Cooking time in minutes */
  cookTime: number;
  servings: number;
  difficulty: Difficulty;
  cuisine?: string;
  category?: string;
  tags: string[];
  dietaryRestrictions?: string[];
  calories?: number | null;
  imageUrl?: string;
  sourceUrl?: string;
  createdAt: string;
  updatedAt: string;
  /** Extraction confidence (0-1) when the recipe was imported from a URL */
  confidence?: number | null;
  /** Extraction method used when the recipe was imported */
  method?: string;
}

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  notes?: string;
}

export type RecipeSortField =
  | 'title'
  | 'prepTime'
  | 'cookTime'
  | 'difficulty'
  | 'createdAt'
  | 'updatedAt';

export type SortOrder = 'asc' | 'desc';

export interface RecipeSearchParams {
  query?: string;
  cuisine?: string;
  category?: string;
  dietaryRestrictions?: string[];
  difficulty?: Difficulty;
  maxPrepTime?: number;
  maxCookTime?: number;
  maxTotalTime?: number;
  tags?: string[];
  page?: number;
  limit?: number;
  sortBy?: RecipeSortField;
  sortOrder?: SortOrder;
}

export interface RecipeApiResponse {
  data: Recipe[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RecipeError {
  message: string;
  code: string;
  details?: unknown;
}

export interface RecipeFilters {
  cuisines: string[];
  dietaryRestrictions: string[];
  difficulties: Difficulty[];
  tags: string[];
}

export interface ExtractionMethod {
  method: string;
  success: boolean;
  confidence?: number;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  data?: unknown;
}

export interface FavoriteRecipe {
  id: string;
  recipeId: string;
  userId: string;
  createdAt: string;
  recipe: Recipe;
}
