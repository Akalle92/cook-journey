import { Difficulty } from '@/types/recipe';

/** 90 → "1 h 30 m", 45 → "45 min", 0 → "—" */
export const formatMinutes = (minutes: number): string => {
  if (!Number.isFinite(minutes) || minutes <= 0) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `${hours} h ${rest} m` : `${hours} h`;
};

export const difficultyLabel = (difficulty: Difficulty): string =>
  difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

export const difficultyColorClass = (difficulty: Difficulty): string => {
  switch (difficulty) {
    case 'easy':
      return 'text-emerald';
    case 'medium':
      return 'text-amber';
    case 'hard':
      return 'text-coral';
    default:
      return 'text-muted-foreground';
  }
};
