import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthProvider } from "@/context/AuthContext";
import { BackgroundProvider } from "@/components/BackgroundSystem/BackgroundContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";

// Route-level code splitting keeps the initial bundle lean; the landing page
// (Index) is eager since it's the most common entry point.
const Profile = lazy(() => import("./pages/Profile"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Favorites = lazy(() => import("@/pages/Favorites"));

const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <BackgroundProvider>
            {/* Calm ambient backdrop that matches the warm dark theme */}
            <div
              aria-hidden
              className="pointer-events-none fixed inset-0 -z-10 bg-background"
              style={{
                backgroundImage:
                  'radial-gradient(60% 50% at 15% 0%, hsl(33 90% 58% / 0.06), transparent 60%), radial-gradient(50% 45% at 100% 10%, hsl(10 86% 66% / 0.05), transparent 55%)',
              }}
            />
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/favorites" element={<Favorites />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </BackgroundProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
