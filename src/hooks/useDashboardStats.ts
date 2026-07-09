import { useQuery } from '@tanstack/react-query';
import { Recipe } from '@/types/recipe';
import { fetchRecipes } from '@/services/recipeApiService';

export interface CategoryData {
  name: string;
  value: number;
}

export interface TimeData {
  name: string;
  value: number;
}

export interface Activity {
  date: string;
  recipeName: string;
  type: string;
  details: string;
}

export interface DashboardStats {
  totalRecipes: number;
  recipesThisMonth: number;
  averageCookingTime: number;
  topCategory: string;
  topCategoryCount: number;
  categories: CategoryData[];
  cookingTimes: TimeData[];
  recentActivity: Activity[];
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const buildStats = (recipes: Recipe[]): DashboardStats => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const recipesThisMonth = recipes.filter(
    (r) => new Date(r.createdAt) >= startOfMonth,
  ).length;

  const totalTime = recipes.reduce((sum, r) => sum + r.prepTime + r.cookTime, 0);
  const averageCookingTime = recipes.length > 0 ? Math.round(totalTime / recipes.length) : 0;

  const categoryCounts = new Map<string, number>();
  for (const r of recipes) {
    const category = r.category || r.cuisine || 'Uncategorized';
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
  }
  const categories = [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  // Recipes added per month over the last six months.
  const cookingTimes: TimeData[] = [];
  for (let i = 5; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const count = recipes.filter((r) => {
      const created = new Date(r.createdAt);
      return created >= month && created < nextMonth;
    }).length;
    cookingTimes.push({ name: MONTH_NAMES[month.getMonth()], value: count });
  }

  const recentActivity: Activity[] = [...recipes]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map((r) => ({
      date: new Date(r.createdAt).toLocaleDateString(),
      recipeName: r.title,
      type: 'saved',
      details: `${r.prepTime + r.cookTime} min · ${r.category || r.cuisine || 'Recipe'}`,
    }));

  return {
    totalRecipes: recipes.length,
    recipesThisMonth,
    averageCookingTime,
    topCategory: categories[0]?.name ?? 'None',
    topCategoryCount: categories[0]?.value ?? 0,
    categories: categories.slice(0, 6),
    cookingTimes,
    recentActivity,
  };
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const response = await fetchRecipes({ limit: 200, sortBy: 'createdAt', sortOrder: 'desc' });
      return buildStats(response.data);
    },
    staleTime: 60_000,
  });
};
