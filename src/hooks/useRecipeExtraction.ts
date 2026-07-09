import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ExtractionResponse,
  extractRecipeFromUrl,
  enhanceRecipeWithFreeModel,
} from '@/services/recipeExtractionService';
import { Recipe } from '@/types/recipe';
import { toast } from '@/hooks/use-toast';

interface ExtractionError {
  status: string;
  message: string;
  suggestion?: string;
}

export const useRecipeExtraction = () => {
  const [extractionError, setExtractionError] = useState<ExtractionError | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showRecipeDetail, setShowRecipeDetail] = useState(false);
  const [retries, setRetries] = useState(0);
  const maxRetries = 3;

  const queryClient = useQueryClient();

  const onSuccess = (response: ExtractionResponse, aiEnhanced: boolean) => {
    setSelectedRecipe(response.data);
    setShowRecipeDetail(true);
    setExtractionError(null);
    queryClient.invalidateQueries({ queryKey: ['recipes'] });
    queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    toast({
      title: aiEnhanced ? 'Recipe created with AI' : 'Recipe imported',
      description: `“${response.data.title}” has been added to your library.`,
    });
  };

  const onError = (error: unknown, aiEnhanced: boolean) => {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to extract a recipe from that URL.';
    setExtractionError({
      status: 'error',
      message,
      suggestion: aiEnhanced
        ? 'Please try again or use a different URL.'
        : 'Try the AI-enhanced import — it can handle pages without structured recipe data.',
    });
    toast({
      title: aiEnhanced ? 'AI import failed' : 'Import failed',
      description: message,
      variant: 'destructive',
    });
  };

  const extractMutation = useMutation({
    mutationFn: (url: string) => extractRecipeFromUrl(url),
    onSuccess: (response) => onSuccess(response, false),
    onError: (error) => onError(error, false),
  });

  const aiMutation = useMutation({
    mutationFn: (url: string) => enhanceRecipeWithFreeModel(url),
    onSuccess: (response) => onSuccess(response, true),
    onError: (error) => onError(error, true),
  });

  const handleRecipeExtraction = (url: string, useAI = false) => {
    setExtractionError(null);
    if (useAI) {
      aiMutation.mutate(url);
    } else {
      extractMutation.mutate(url);
    }
  };

  const handleRetry = (url: string) => {
    if (retries < maxRetries) {
      setRetries((r) => r + 1);
      handleRecipeExtraction(url, true);
    } else {
      toast({
        title: 'Maximum retries reached',
        description: 'Please try again with a different URL.',
        variant: 'destructive',
      });
    }
  };

  return {
    extractionError,
    selectedRecipe,
    showRecipeDetail,
    retries,
    maxRetries,
    isLoading: extractMutation.isPending || aiMutation.isPending,
    handleRecipeExtraction,
    handleRetry,
    handleTryWithAI: (url: string) => handleRecipeExtraction(url, true),
    setSelectedRecipe,
    setShowRecipeDetail,
    resetRetries: () => setRetries(0),
  };
};
