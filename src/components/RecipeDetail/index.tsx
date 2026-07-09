import React, { useState } from 'react';
import { Recipe } from '@/types/recipe';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { deleteRecipe } from '@/services/recipeApiService';
import RecipeDetailDialog from './RecipeDetailDialog';
import DeleteRecipeDialog from './DeleteRecipeDialog';
import CookingModeView from '../CookingMode/CookingModeView';
import ShoppingListGenerator from '../ShoppingList/ShoppingListGenerator';

interface RecipeDetailProps {
  recipe: Recipe | null;
  isOpen: boolean;
  onClose: () => void;
}

const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe, isOpen, onClose }) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cookingModeActive, setCookingModeActive] = useState(false);
  const [shoppingListOpen, setShoppingListOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  if (!recipe) return null;

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await deleteRecipe(recipe.id);
      setDeleteDialogOpen(false);
      onClose();
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast({
        title: 'Recipe deleted',
        description: `“${recipe.title}” has been removed from your library.`,
      });
    } catch (error) {
      toast({
        title: 'Deletion failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <RecipeDetailDialog
        recipe={recipe}
        isOpen={isOpen && !cookingModeActive}
        onClose={onClose}
        onDeleteClick={() => setDeleteDialogOpen(true)}
        onStartCooking={() => {
          setCookingModeActive(true);
          onClose();
        }}
        onGenerateShoppingList={() => setShoppingListOpen(true)}
      />

      <DeleteRecipeDialog
        recipeName={recipe.title}
        isOpen={deleteDialogOpen}
        isDeleting={isDeleting}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
      />

      {cookingModeActive && (
        <CookingModeView
          recipe={recipe}
          onClose={() => setCookingModeActive(false)}
          onGenerateShoppingList={() => setShoppingListOpen(true)}
        />
      )}

      <ShoppingListGenerator
        recipe={recipe}
        isOpen={shoppingListOpen}
        onClose={() => setShoppingListOpen(false)}
      />
    </>
  );
};

export default RecipeDetail;
