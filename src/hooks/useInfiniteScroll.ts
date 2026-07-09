import { useEffect, useRef, useCallback } from 'react';

interface UseInfiniteScrollProps {
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  /** Distance in px before the sentinel enters the viewport to trigger a load. */
  rootMargin?: number;
}

export function useInfiniteScroll({
  onLoadMore,
  hasMore,
  isLoading,
  rootMargin = 200,
}: UseInfiniteScrollProps) {
  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !isLoading) {
            onLoadMore();
          }
        },
        { rootMargin: `0px 0px ${rootMargin}px 0px`, threshold: 0 }
      );

      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore, onLoadMore, rootMargin]
  );

  useEffect(() => () => observer.current?.disconnect(), []);

  return { lastElementRef };
}
