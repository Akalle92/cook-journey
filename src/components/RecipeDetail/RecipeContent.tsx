import React, { useMemo, useState } from 'react';
import { Minus, Plus, Printer, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Recipe } from '@/types/recipe';
import { Progress } from '@/components/ui/progress';
import { scaleRecipe } from '@/utils/recipeScaler';
import { printRecipe } from '@/utils/recipePrinter';
import { cn } from '@/lib/utils';

interface RecipeContentProps {
  recipe: Recipe;
}

type Tab = 'ingredients' | 'instructions';

const RecipeContent: React.FC<RecipeContentProps> = ({ recipe }) => {
  const [activeTab, setActiveTab] = useState<Tab>('ingredients');
  const [servings, setServings] = useState<number>(recipe.servings);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(new Set());

  const scaled = useMemo(
    () => (servings === recipe.servings ? recipe : scaleRecipe(recipe, servings)),
    [recipe, servings],
  );

  const instructions = recipe.instructions.filter((i) => i && i.trim().length > 0);
  const ingredients = scaled.ingredients.filter((i) => i && i.trim().length > 0);

  const progress =
    instructions.length > 0 ? (completedSteps.size / instructions.length) * 100 : 0;

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const toggleIngredient = (index: number) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <>
      {/* Tabs */}
      <div className="sticky top-0 z-10 border-b border-border bg-card/90 px-6 backdrop-blur-lg">
        <div className="flex items-center justify-between">
          <div className="flex gap-6 font-mono text-xs uppercase tracking-wider">
            {(['ingredients', 'instructions'] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                aria-selected={activeTab === tab}
                role="tab"
                className={cn(
                  'border-b-2 pb-2.5 pt-3 transition-colors',
                  activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => printRecipe(recipe)}
            aria-label="Print recipe"
          >
            <Printer className="h-4 w-4" />
          </Button>
        </div>

        {activeTab === 'instructions' && instructions.length > 0 && (
          <div className="pb-3 pt-1">
            <div className="mb-1 flex justify-between font-mono text-[11px] text-muted-foreground">
              <span>Progress</span>
              <span>
                {completedSteps.size} / {instructions.length} steps
              </span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}
      </div>

      <div className="px-6 py-5">
        {activeTab === 'ingredients' ? (
          <div className="space-y-5">
            {/* Servings scaler */}
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Servings
                </p>
                {servings !== recipe.servings && (
                  <p className="text-xs text-primary">scaled from {recipe.servings}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  disabled={servings <= 1}
                  aria-label="Decrease servings"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-8 text-center font-mono text-lg font-bold">{servings}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => setServings((s) => Math.min(24, s + 1))}
                  disabled={servings >= 24}
                  aria-label="Increase servings"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
                {servings !== recipe.servings && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full text-muted-foreground"
                    onClick={() => setServings(recipe.servings)}
                    aria-label="Reset servings"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>

            <ul className="space-y-1">
              {ingredients.length > 0 ? (
                ingredients.map((ingredient, index) => {
                  const checked = checkedIngredients.has(index);
                  return (
                    <li key={index}>
                      <button
                        type="button"
                        onClick={() => toggleIngredient(index)}
                        className={cn(
                          'flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/40',
                          checked && 'opacity-50',
                        )}
                        aria-pressed={checked}
                      >
                        <span
                          className={cn(
                            'mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                            checked ? 'border-primary bg-primary' : 'border-muted-foreground/40',
                          )}
                        >
                          {checked && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
                        </span>
                        <span className={cn('text-sm leading-relaxed', checked && 'line-through')}>
                          {ingredient}
                        </span>
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="text-sm text-muted-foreground">No ingredients found.</li>
              )}
            </ul>
          </div>
        ) : (
          <ol className="space-y-5">
            {instructions.length > 0 ? (
              instructions.map((instruction, index) => {
                const done = completedSteps.has(index);
                return (
                  <li key={index} className="flex gap-4">
                    <button
                      onClick={() => toggleStep(index)}
                      aria-label={done ? `Mark step ${index + 1} as not done` : `Mark step ${index + 1} as done`}
                      aria-pressed={done}
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-sm transition-all',
                        done
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                      )}
                    >
                      {index + 1}
                    </button>
                    <p
                      className={cn(
                        'pt-1 text-sm leading-relaxed transition-colors',
                        done && 'text-muted-foreground line-through',
                      )}
                    >
                      {instruction}
                    </p>
                  </li>
                );
              })
            ) : (
              <li className="text-sm text-muted-foreground">No instructions found.</li>
            )}
          </ol>
        )}
      </div>
    </>
  );
};

export default RecipeContent;
