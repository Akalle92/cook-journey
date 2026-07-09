import React from 'react';
import Header from '@/components/Header';
import { GlassCard, GlassCardContent, GlassCardHeader } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import CookingActivityList from '@/components/Dashboard/CookingActivityList';
import CookingStatCards from '@/components/Dashboard/CookingStatCards';
import RecipeCategoriesChart from '@/components/Dashboard/RecipeCategoriesChart';
import CookingTimeChart from '@/components/Dashboard/CookingTimeChart';
import { useDashboardStats } from '@/hooks/useDashboardStats';

const Dashboard = () => {
  const { data: stats, isLoading } = useDashboardStats();

  return (
    <div className="min-h-screen">
      <Header />

      <main className="container mx-auto px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">Kitchen Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              What your recipe library says about how you cook.
            </p>
          </div>
          <Button variant="ghost" asChild className="group hidden sm:inline-flex">
            <Link to="/" className="flex items-center gap-1">
              All recipes
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        {isLoading && (
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, index) => (
              <GlassCard key={index}>
                <GlassCardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </GlassCardHeader>
                <GlassCardContent>
                  <Skeleton className="mb-2 h-8 w-16" />
                  <Skeleton className="h-4 w-full" />
                </GlassCardContent>
              </GlassCard>
            ))}
          </div>
        )}

        {!isLoading && stats && (
          <>
            <CookingStatCards stats={stats} />

            <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <RecipeCategoriesChart categories={stats.categories} />
              <CookingTimeChart timeData={stats.cookingTimes} />
            </div>

            <CookingActivityList activities={stats.recentActivity} />
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
