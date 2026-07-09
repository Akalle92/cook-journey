import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Link2, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { toast } from '@/hooks/use-toast';

interface RecipeUrlInputProps {
  onSubmit: (url: string, useAI?: boolean) => void;
  isLoading: boolean;
}

const RecipeUrlInput = ({ onSubmit, isLoading }: RecipeUrlInputProps) => {
  const [url, setUrl] = useState('');
  const [useAI, setUseAI] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;

    try {
      new URL(trimmed);
    } catch {
      toast({
        title: 'Invalid URL',
        description: 'Please enter a full URL, including https://',
        variant: 'destructive',
      });
      return;
    }
    onSubmit(trimmed, useAI);
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
      <div className="glass flex flex-col gap-2 rounded-2xl p-2 shadow-elevation-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="recipe-url"
            type="url"
            inputMode="url"
            placeholder="Paste any recipe URL — blog, Instagram, anywhere…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            aria-label="Recipe URL"
            className="h-12 border-0 bg-transparent pl-11 text-base shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
        <Button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="h-12 rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-40"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Importing…
            </>
          ) : (
            <>
              Import recipe
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        <Switch id="use-ai" checked={useAI} onCheckedChange={setUseAI} aria-label="Use AI-enhanced import" />
        <Label htmlFor="use-ai" className="flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-purple" />
          AI-enhanced import
        </Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="text-xs text-muted-foreground/70 underline decoration-dotted underline-offset-2">
              what's this?
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            AI can reconstruct a structured recipe from pages without standard
            recipe markup — captions, videos, or free-form posts.
          </TooltipContent>
        </Tooltip>
      </div>
    </form>
  );
};

export default RecipeUrlInput;
