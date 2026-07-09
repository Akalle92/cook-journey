import React from 'react';
import { ChefHat, Clock, Flame, Users, UtensilsCrossed } from 'lucide-react';
import { Recipe } from '@/types/recipe';
import { formatMinutes, difficultyLabel, difficultyColorClass } from '@/utils/format';
import { cn } from '@/lib/utils';

interface RecipeMetadataProps {
  recipe: Recipe;
}

const MetaChip: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClassName?: string;
}> = ({ icon, label, value, valueClassName }) => (
  <div
    className="flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1.5"
    title={label}
  >
    {icon}
    <span className={cn('text-sm', valueClassName)}>{value}</span>
  </div>
);

const RecipeMetadata: React.FC<RecipeMetadataProps> = ({ recipe }) => {
  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <MetaChip
        icon={<Clock className="h-4 w-4 text-primary" />}
        label="Total time (prep + cook)"
        value={formatMinutes(totalTime)}
      />
      <MetaChip
        icon={<Users className="h-4 w-4 text-teal" />}
        label="Servings"
        value={`Serves ${recipe.servings}`}
      />
      <MetaChip
        icon={<UtensilsCrossed className="h-4 w-4 text-purple" />}
        label="Ingredient count"
        value={`${recipe.ingredients.filter((i) => i && i.trim()).length} ingredients`}
      />
      <MetaChip
        icon={<ChefHat className={cn('h-4 w-4', difficultyColorClass(recipe.difficulty))} />}
        label="Difficulty"
        value={difficultyLabel(recipe.difficulty)}
        valueClassName={difficultyColorClass(recipe.difficulty)}
      />
      {recipe.calories != null && recipe.calories > 0 && (
        <MetaChip
          icon={<Flame className="h-4 w-4 text-coral" />}
          label="Calories per serving"
          value={`${recipe.calories} kcal`}
        />
      )}
    </div>
  );
};

export default RecipeMetadata;
