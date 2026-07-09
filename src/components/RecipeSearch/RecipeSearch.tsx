import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Difficulty, RecipeFilters, RecipeSearchParams } from '@/types/recipe';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';

const ALL = 'all';

interface RecipeSearchProps {
  onSearch: (params: RecipeSearchParams) => void;
  filters: RecipeFilters;
  currentFilters: RecipeSearchParams;
  isLoading?: boolean;
}

export const RecipeSearch: React.FC<RecipeSearchProps> = ({
  onSearch,
  filters,
  currentFilters,
}) => {
  const [searchQuery, setSearchQuery] = React.useState(currentFilters.query || '');
  const [cuisine, setCuisine] = React.useState(currentFilters.cuisine || ALL);
  const [difficulty, setDifficulty] = React.useState<string>(currentFilters.difficulty || ALL);
  const [selectedTags, setSelectedTags] = React.useState<string[]>(currentFilters.tags || []);
  const [showFilters, setShowFilters] = React.useState(false);

  const debouncedQuery = useDebounce(searchQuery, 300);

  React.useEffect(() => {
    onSearch({
      query: debouncedQuery || undefined,
      cuisine: cuisine !== ALL ? cuisine : undefined,
      difficulty: difficulty !== ALL ? (difficulty as Difficulty) : undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
    });
  }, [debouncedQuery, cuisine, difficulty, selectedTags, onSearch]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const activeFilterCount =
    (cuisine !== ALL ? 1 : 0) + (difficulty !== ALL ? 1 : 0) + selectedTags.length;

  const clearAll = () => {
    setSearchQuery('');
    setCuisine(ALL);
    setDifficulty(ALL);
    setSelectedTags([]);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search recipes, ingredients, cuisines…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 rounded-full border-border bg-card pl-10 pr-10 transition-colors focus-visible:border-primary/50"
            aria-label="Search recipes"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowFilters((s) => !s)}
          aria-expanded={showFilters}
          className={cn(
            'h-11 gap-2 rounded-full border-border bg-card px-4',
            (showFilters || activeFilterCount > 0) && 'border-primary/50 text-primary',
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary font-mono text-[11px] font-bold text-primary-foreground">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {showFilters && (
        <div className="animate-fade-in space-y-4 rounded-xl border border-border bg-card p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select value={cuisine} onValueChange={setCuisine}>
              <SelectTrigger aria-label="Cuisine">
                <SelectValue placeholder="Cuisine" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All cuisines</SelectItem>
                {filters.cuisines.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger aria-label="Difficulty">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Any difficulty</SelectItem>
                {filters.difficulties.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.tags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                onClick={() => toggleTag(tag)}
                role="checkbox"
                aria-checked={selectedTags.includes(tag)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleTag(tag);
                  }
                }}
                className="cursor-pointer select-none transition-transform hover:scale-105"
              >
                {tag}
              </Badge>
            ))}
          </div>

          {(activeFilterCount > 0 || searchQuery) && (
            <Button type="button" variant="ghost" size="sm" onClick={clearAll} className="text-muted-foreground">
              <X className="mr-1 h-4 w-4" /> Clear everything
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
