import React from 'react';
import Header from '@/components/Header';
import RecipeDetail from '@/components/RecipeDetail/index';
import { Recipe } from '@/types/recipe';
import ExtractRecipeSection from '@/components/RecipeExtraction/ExtractRecipeSection';
import RecipeDisplaySection from '@/components/RecipeDisplaySection';
import { useRecipeExtraction } from '@/hooks/useRecipeExtraction';
import { RecipeSearch } from '@/components/RecipeSearch/RecipeSearch';
import { useRecipeSearch } from '@/hooks/useRecipeSearch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

const Index = () => {
  const {
    selectedRecipe,
    showRecipeDetail,
    setSelectedRecipe,
    setShowRecipeDetail,
  } = useRecipeExtraction();

  const {
    recipes,
    total,
    isLoading,
    isError,
    error,
    filters,
    searchParams,
    hasMore,
    handleSearch,
    handleSortChange,
    handleRetry,
    loadMore,
  } = useRecipeSearch();

  const handleRecipeClick = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setShowRecipeDetail(true);
  };

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="hero-glow grain relative overflow-hidden border-b border-border">
        <div className="container relative mx-auto px-4 pb-14 pt-16 text-center sm:pb-20 sm:pt-24">
          <p className="animate-fade-in-up font-mono text-xs uppercase tracking-[0.25em] text-primary">
            Your personal cookbook
          </p>
          <h1 className="animate-fade-in-up animation-delay-75 mx-auto mt-4 max-w-3xl font-display text-4xl font-black leading-tight sm:text-6xl">
            Every recipe you love,
            <br />
            <span className="text-gradient italic">one journey.</span>
          </h1>
          <p className="animate-fade-in-up animation-delay-150 mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Import recipes from any link, scale them to your table, cook them
            step by step — and build a library that's truly yours.
          </p>

          <div className="animate-fade-in-up animation-delay-225 mt-9">
            <ExtractRecipeSection />
          </div>
        </div>
      </section>

      <main className="container mx-auto space-y-8 px-4 py-10">
        <RecipeSearch
          onSearch={handleSearch}
          filters={filters}
          currentFilters={searchParams}
          isLoading={isLoading}
        />

        {isError && error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Couldn't load recipes</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>{error.message}</span>
              <Button variant="outline" size="sm" onClick={() => handleRetry()} className="ml-4">
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <RecipeDisplaySection
          title="Your library"
          total={total}
          recipes={recipes}
          isLoading={isLoading}
          isError={isError}
          onRecipeClick={handleRecipeClick}
          onLoadMore={loadMore}
          hasMore={hasMore}
          sortBy={searchParams.sortBy || 'createdAt'}
          sortOrder={searchParams.sortOrder || 'desc'}
          onSortChange={handleSortChange}
        />
      </main>

      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center font-mono text-xs text-muted-foreground">
          Cook Journey — cook more, scroll less.
        </div>
      </footer>

      <RecipeDetail
        recipe={selectedRecipe}
        isOpen={showRecipeDetail}
        onClose={() => setShowRecipeDetail(false)}
      />
    </div>
  );
};

export default Index;
