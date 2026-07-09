import React, { useState } from 'react';
import { Clock, Users, ChefHat, Heart, UtensilsCrossed, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Recipe } from '@/types/recipe';
import { useFavorites } from '@/hooks/useFavorites';
import { formatMinutes, difficultyLabel, difficultyColorClass } from '@/utils/format';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: (recipe: Recipe) => void;
  /** Position in the grid, used to stagger the entrance animation */
  index?: number;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick, index = 0 }) => {
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [imageFailed, setImageFailed] = useState(false);
  const [heartAnimating, setHeartAnimating] = useState(false);

  const isSaved = favoriteIds.includes(recipe.id);
  const totalTime = recipe.prepTime + recipe.cookTime;

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nowFavorite = toggleFavorite(recipe);
    if (nowFavorite) {
      setHeartAnimating(true);
    }
  };

  return (
    <article
      onClick={() => onClick(recipe)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(recipe);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View recipe: ${recipe.title}`}
      className={cn(
        'group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl',
        'border border-border bg-card card-lift',
        'hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'animate-fade-in-up',
      )}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {recipe.imageUrl && !imageFailed ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-card">
            <UtensilsCrossed className="h-12 w-12 text-muted-foreground/50" />
          </div>
        )}

        {/* Legibility gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {/* Category + AI badges */}
        <div className="absolute left-3 top-3 flex gap-2">
          {recipe.category && (
            <Badge className="border-0 bg-black/55 font-mono text-[11px] uppercase tracking-wider text-offwhite backdrop-blur-sm hover:bg-black/70">
              {recipe.category}
            </Badge>
          )}
          {recipe.method?.includes('ai') && (
            <Badge className="border-0 bg-purple/70 text-[11px] text-offwhite backdrop-blur-sm hover:bg-purple/80">
              <Sparkles className="mr-1 h-3 w-3" /> AI
            </Badge>
          )}
        </div>

        {/* Favorite */}
        <button
          type="button"
          onClick={handleSave}
          aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
          aria-pressed={isSaved}
          className={cn(
            'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full',
            'bg-black/45 backdrop-blur-sm transition-colors duration-200',
            'hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          )}
        >
          <Heart
            onAnimationEnd={() => setHeartAnimating(false)}
            className={cn(
              'h-[18px] w-[18px] transition-colors duration-200',
              isSaved ? 'fill-coral text-coral' : 'text-offwhite/85',
              heartAnimating && 'animate-heart-pop',
            )}
          />
        </button>

        {/* Title over the image */}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-display text-xl font-bold leading-snug text-offwhite drop-shadow-md line-clamp-2">
            {recipe.title}
          </h3>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        {recipe.description && (
          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
            {recipe.description}
          </p>
        )}

        {recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {recipe.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-muted text-[11px] font-normal text-muted-foreground hover:bg-muted"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center gap-4 border-t border-border pt-3 font-mono text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5" title="Total time">
            <Clock className="h-3.5 w-3.5 text-primary" />
            {formatMinutes(totalTime)}
          </span>
          <span className="flex items-center gap-1.5" title="Servings">
            <Users className="h-3.5 w-3.5 text-teal" />
            {recipe.servings}
          </span>
          <span
            className={cn('ml-auto flex items-center gap-1.5', difficultyColorClass(recipe.difficulty))}
            title="Difficulty"
          >
            <ChefHat className="h-3.5 w-3.5" />
            {difficultyLabel(recipe.difficulty)}
          </span>
        </div>
      </div>
    </article>
  );
};

export default RecipeCard;
