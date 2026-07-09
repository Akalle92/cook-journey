import React from 'react';
import { Recipe, RecipeSortField, SortOrder } from '@/types/recipe';
import { RecipeCard } from '@/components/RecipeCard';
import { RecipeCardSkeleton } from '@/components/RecipeCard/RecipeCardSkeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, ArrowDownWideNarrow, ArrowUpNarrowWide, CookingPot } from 'lucide-react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface RecipeDisplaySectionProps {
  recipes: Recipe[];
  isLoading: boolean;
  isError: boolean;
  onRecipeClick: (recipe: Recipe) => void;
  onLoadMore: () => void;
  hasMore: boolean;
  sortBy: RecipeSortField;
  sortOrder: SortOrder;
  onSortChange: (field: RecipeSortField, order: SortOrder) => void;
  emptyMessage?: string;
  title?: string;
  total?: number;
}

const sortOptions: { value: RecipeSortField; label: string }[] = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'title', label: 'Title' },
  { value: 'prepTime', label: 'Prep time' },
  { value: 'cookTime', label: 'Cook time' },
  { value: 'difficulty', label: 'Difficulty' },
];

const RecipeDisplaySection: React.FC<RecipeDisplaySectionProps> = ({
  recipes,
  isLoading,
  isError,
  onRecipeClick,
  onLoadMore,
  hasMore,
  sortBy,
  sortOrder,
  onSortChange,
  emptyMessage = 'No recipes match your search. Try loosening the filters.',
  title,
  total,
}) => {
  const { lastElementRef } = useInfiniteScroll({
    onLoadMore,
    hasMore,
    isLoading,
  });

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Something went wrong</AlertTitle>
        <AlertDescription>Failed to load recipes. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  if (recipes.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <CookingPot className="h-8 w-8 text-muted-foreground" />
        </div>
        <div>
          <p className="font-display text-xl font-semibold">Nothing on the menu yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          {title && <h2 className="font-display text-2xl font-bold">{title}</h2>}
          {typeof total === 'number' && total > 0 && (
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {total} {total === 1 ? 'recipe' : 'recipes'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={sortBy}
            onValueChange={(value: RecipeSortField) => onSortChange(value, sortOrder)}
          >
            <SelectTrigger className="h-9 w-[140px] rounded-full bg-card text-sm" aria-label="Sort by">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full bg-card"
            onClick={() => onSortChange(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
            aria-label={sortOrder === 'asc' ? 'Sorted ascending — switch to descending' : 'Sorted descending — switch to ascending'}
          >
            {sortOrder === 'asc' ? (
              <ArrowUpNarrowWide className="h-4 w-4" />
            ) : (
              <ArrowDownWideNarrow className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe, index) => (
          <div
            key={recipe.id}
            ref={index === recipes.length - 1 ? lastElementRef : undefined}
            className="h-full"
          >
            <RecipeCard recipe={recipe} onClick={onRecipeClick} index={index % 9} />
          </div>
        ))}
        {isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <RecipeCardSkeleton key={`skeleton-${index}`} />
          ))}
      </div>
    </section>
  );
};

export default RecipeDisplaySection;
