import { scaleRecipe, formatTime } from '../recipeScaler';
import { Recipe } from '@/types/recipe';

describe('recipeScaler', () => {
  const mockRecipe: Recipe = {
    id: '1',
    title: 'Test Recipe',
    description: 'Test Description',
    ingredients: ['2 cups flour', '1 tbsp sugar', '3 eggs', '1/2 cup milk', '1 tsp vanilla'],
    instructions: ['Step 1', 'Step 2'],
    prepTime: 30,
    cookTime: 60,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Italian',
    dietaryRestrictions: ['vegetarian'],
    calories: 500,
    imageUrl: 'image1.jpg',
    tags: ['dessert'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    category: 'Dessert',
    confidence: 0.95,
    method: 'manual',
  };

  describe('scaleRecipe', () => {
    it('scales ingredients up (2x servings)', () => {
      const scaled = scaleRecipe(mockRecipe, 8);
      expect(scaled.ingredients).toEqual([
        '4 cups flour',
        '2 tbsp sugar',
        '6 eggs',
        '1 cup milk',
        '2 tsp vanilla',
      ]);
    });

    it('scales ingredients down (0.5x servings), including fractions', () => {
      const scaled = scaleRecipe(mockRecipe, 2);
      expect(scaled.ingredients).toEqual([
        '1 cups flour',
        '0.5 tbsp sugar',
        '1.5 eggs',
        '0.25 cup milk',
        '0.5 tsp vanilla',
      ]);
    });

    it('leaves ingredients without a leading quantity untouched', () => {
      const recipeWithText = {
        ...mockRecipe,
        ingredients: ['2 cups flour', 'salt to taste', '3 eggs'],
      };
      const scaled = scaleRecipe(recipeWithText, 8);
      expect(scaled.ingredients).toEqual(['4 cups flour', 'salt to taste', '6 eggs']);
    });

    it('preserves the unit when scaling', () => {
      const recipe = { ...mockRecipe, ingredients: ['16 tbsp sugar', '4 cups milk'] };
      const scaled = scaleRecipe(recipe, 2);
      expect(scaled.ingredients).toEqual(['8 tbsp sugar', '2 cups milk']);
    });

    it('does not scale prep and cook times, but updates servings', () => {
      const scaled = scaleRecipe(mockRecipe, 8);
      expect(scaled.prepTime).toBe(30);
      expect(scaled.cookTime).toBe(60);
      expect(scaled.servings).toBe(8);
    });
  });

  describe('formatTime', () => {
    it('formats minutes correctly', () => {
      expect(formatTime(45)).toBe('45m');
      expect(formatTime(90)).toBe('1h 30m');
      expect(formatTime(150)).toBe('2h 30m');
    });

    it('handles zero minutes', () => {
      expect(formatTime(0)).toBe('0m');
    });

    it('handles exact hours', () => {
      expect(formatTime(60)).toBe('1h 0m');
      expect(formatTime(120)).toBe('2h 0m');
    });
  });
});
