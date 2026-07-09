import { useCallback, useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import {
  RecipeApiResponse,
  RecipeError,
  RecipeFilters,
  RecipeSearchParams,
  RecipeSortField,
  SortOrder,
} from '@/types/recipe';
import { fetchRecipes } from '@/services/recipeApiService';

const DEFAULT_FILTERS: RecipeFilters = {
  cuisines: ['Italian', 'Mexican', 'Indian', 'Japanese', 'Thai', 'Greek', 'Vietnamese', 'French', 'American', 'Middle Eastern'],
  dietaryRestrictions: ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 'Paleo'],
  difficulties: ['easy', 'medium', 'hard'],
  tags: ['Quick', 'Healthy', 'Comfort Food', 'Party', 'Breakfast', 'Lunch', 'Dinner', 'Dessert'],
};

const ITEMS_PER_PAGE = 9;

export const useRecipeSearch = () => {
  const [searchParams, setSearchParams] = useState<RecipeSearchParams>({
    limit: ITEMS_PER_PAGE,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const {
    data,
    isLoading,
    isError,
    error: queryError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['recipes', searchParams],
    queryFn: ({ pageParam }) => fetchRecipes({ ...searchParams, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: RecipeApiResponse) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    staleTime: 60_000,
    retry: 1,
  });

  const error: RecipeError | null = useMemo(
    () =>
      isError
        ? {
            message: queryError instanceof Error ? queryError.message : 'Failed to fetch recipes',
            code: 'FETCH_ERROR',
          }
        : null,
    [isError, queryError],
  );

  const handleSearch = useCallback((params: RecipeSearchParams) => {
    setSearchParams((prev) => ({ ...prev, ...params }));
  }, []);

  const handleSortChange = useCallback((field: RecipeSortField, order: SortOrder) => {
    setSearchParams((prev) => ({ ...prev, sortBy: field, sortOrder: order }));
  }, []);

  const recipes = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data],
  );
  const total = data?.pages[0]?.total ?? 0;

  return {
    recipes,
    total,
    isLoading: isLoading || isFetchingNextPage,
    isError,
    error,
    searchParams,
    filters: DEFAULT_FILTERS,
    hasMore: hasNextPage ?? false,
    handleSearch,
    handleSortChange,
    handleRetry: refetch,
    loadMore: fetchNextPage,
  };
};
