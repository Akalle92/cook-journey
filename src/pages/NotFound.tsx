import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ChefHat, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error('404: attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="hero-glow flex min-h-screen items-center justify-center px-4">
      <div className="animate-fade-in-up text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15">
          <ChefHat className="h-8 w-8 text-primary" />
        </div>
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-primary">Error 404</p>
        <h1 className="mt-3 font-display text-5xl font-black">
          This dish isn't <span className="text-gradient italic">on the menu.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          The page you're looking for was moved, deleted, or never existed. Let's
          get you back to the kitchen.
        </p>
        <Button asChild className="mt-8 rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90">
          <Link to="/">
            <Home className="mr-2 h-4 w-4" />
            Back to recipes
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
