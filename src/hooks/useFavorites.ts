import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Recipe } from '@/types/recipe';
import {
  getFavoriteIds,
  getFavoriteRecipes,
  isFavorite,
  setFavoritesUser,
  subscribeToFavorites,
  toggleFavorite as toggleFavoriteInStore,
} from '@/services/favoriteService';
import { subscribeToStore } from '@/services/recipeStore';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';

const subscribe = (onChange: () => void) => {
  const unsubFavorites = subscribeToFavorites(onChange);
  const unsubRecipes = subscribeToStore(onChange);
  return () => {
    unsubFavorites();
    unsubRecipes();
  };
};

let cachedIds: string[] = [];
let cachedKey = '';

const getIdsSnapshot = (): string[] => {
  const ids = getFavoriteIds();
  const key = ids.join('|');
  if (key !== cachedKey) {
    cachedKey = key;
    cachedIds = ids;
  }
  return cachedIds;
};

export const useFavorites = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    setFavoritesUser(user?.id ?? null);
  }, [user?.id]);

  const favoriteIds = useSyncExternalStore(subscribe, getIdsSnapshot, getIdsSnapshot);

  const toggleFavorite = useCallback(
    (recipe: Recipe) => {
      const nowFavorite = toggleFavoriteInStore(recipe.id);
      toast({
        title: nowFavorite ? 'Saved to favorites' : 'Removed from favorites',
        description: recipe.title,
      });
      return nowFavorite;
    },
    [toast],
  );

  const getFavorites = useCallback((): Recipe[] => getFavoriteRecipes(), []);

  return {
    favoriteIds,
    isFavorite: useCallback((recipeId: string) => isFavorite(recipeId), []),
    toggleFavorite,
    getFavorites,
  };
};
