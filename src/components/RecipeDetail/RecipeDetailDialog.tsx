import React from 'react';
import { Recipe } from '@/types/recipe';
import { BookOpen, Heart, Share2, ShoppingCart, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import RecipeContent from './RecipeContent';
import RecipeMetadata from './RecipeMetadata';
import { Button } from '@/components/ui/button';
import { useFavorites } from '@/hooks/useFavorites';
import { shareRecipe } from '@/utils/recipeSharer';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface RecipeDetailDialogProps {
  recipe: Recipe;
  isOpen: boolean;
  onClose: () => void;
  onDeleteClick: () => void;
  onStartCooking: () => void;
  onGenerateShoppingList: () => void;
}

const RecipeDetailDialog: React.FC<RecipeDetailDialogProps> = ({
  recipe,
  isOpen,
  onClose,
  onDeleteClick,
  onStartCooking,
  onGenerateShoppingList,
}) => {
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const isSaved = favoriteIds.includes(recipe.id);

  const handleShare = async () => {
    try {
      await shareRecipe(recipe);
      toast({ title: 'Shared', description: 'Recipe shared (or copied to clipboard).' });
    } catch {
      toast({
        title: 'Sharing failed',
        description: 'Could not share this recipe.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="flex max-h-[92vh] w-full max-w-4xl flex-col gap-0 overflow-hidden border-border bg-card p-0">
        {/* Hero image header */}
        <div className="relative h-56 w-full shrink-0 overflow-hidden sm:h-64">
          {recipe.imageUrl ? (
            <img src={recipe.imageUrl} alt={recipe.title} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-muted to-card" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 px-6 pb-4">
            {recipe.category && (
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
                {recipe.category}
                {recipe.cuisine ? ` · ${recipe.cuisine}` : ''}
              </p>
            )}
            <DialogTitle className="mt-1 font-display text-3xl font-bold leading-tight">
              {recipe.title}
            </DialogTitle>
            {recipe.description && (
              <DialogDescription className="mt-1.5 max-w-2xl text-sm text-muted-foreground line-clamp-2">
                {recipe.description}
              </DialogDescription>
            )}
          </div>

          <div className="absolute right-4 top-4 flex gap-2">
            <Button
              variant="secondary"
              size="icon"
              onClick={() => toggleFavorite(recipe)}
              aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
              className="h-9 w-9 rounded-full bg-black/45 backdrop-blur-sm hover:bg-black/65"
            >
              <Heart className={cn('h-4 w-4', isSaved ? 'fill-coral text-coral' : 'text-offwhite')} />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={handleShare}
              aria-label="Share recipe"
              className="h-9 w-9 rounded-full bg-black/45 backdrop-blur-sm hover:bg-black/65"
            >
              <Share2 className="h-4 w-4 text-offwhite" />
            </Button>
          </div>
        </div>

        <div className="px-6 pt-3">
          <RecipeMetadata recipe={recipe} />
        </div>

        <div className="flex-1 overflow-y-auto">
          <RecipeContent recipe={recipe} />
        </div>

        {/* Action bar */}
        <div className="flex items-center justify-between gap-2 border-t border-border bg-background/40 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onDeleteClick}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onGenerateShoppingList}>
              <ShoppingCart className="mr-2 h-4 w-4" />
              Shopping list
            </Button>
            <Button
              size="sm"
              onClick={onStartCooking}
              className="bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <BookOpen className="mr-2 h-4 w-4" />
              Start cooking
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RecipeDetailDialog;
