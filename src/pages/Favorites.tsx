import React, { useMemo, useState } from 'react';
import Header from '@/components/Header';
import RecipeDetail from '@/components/RecipeDetail/index';
import { Recipe, RecipeSortField, SortOrder } from '@/types/recipe';
import RecipeDisplaySection from '@/components/RecipeDisplaySection';
import { useFavorites } from '@/hooks/useFavorites';
import { Heart } from 'lucide-react';

const difficultyRank: Record<string, number> = { easy: 0, medium: 1, hard: 2 };

const Favorites = () => {
  const { favoriteIds, getFavorites } = useFavorites();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showRecipeDetail, setShowRecipeDetail] = useState(false);
  const [sortBy, setSortBy] = useState<RecipeSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const favorites = useMemo(() => {
    const list = [...getFavorites()];
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
        case 'prepTime':
          cmp = a.prepTime - b.prepTime;
          break;
        case 'cookTime':
          cmp = a.cookTime - b.cookTime;
          break;
        case 'difficulty':
          cmp = (difficultyRank[a.difficulty] ?? 1) - (difficultyRank[b.difficulty] ?? 1);
          break;
        default:
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
    return list;
    // favoriteIds is the reactive signal that the underlying store changed
  }, [getFavorites, favoriteIds, sortBy, sortOrder]);

  const handleRecipeClick = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setShowRecipeDetail(true);
  };

  return (
    <div className="min-h-screen">
      <Header />

      <main className="container mx-auto px-4 py-10">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral/15">
            <Heart className="h-5 w-5 fill-coral text-coral" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-bold">Favorites</h1>
            <p className="text-sm text-muted-foreground">
              The recipes you keep coming back to.
            </p>
          </div>
        </div>

        <RecipeDisplaySection
          recipes={favorites}
          total={favorites.length}
          isLoading={false}
          isError={false}
          onRecipeClick={handleRecipeClick}
          onLoadMore={() => {}}
          hasMore={false}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={(field, order) => {
            setSortBy(field);
            setSortOrder(order);
          }}
          emptyMessage="Tap the heart on any recipe to save it here."
        />
      </main>

      <RecipeDetail
        recipe={selectedRecipe}
        isOpen={showRecipeDetail}
        onClose={() => setShowRecipeDetail(false)}
      />
    </div>
  );
};

export default Favorites;
