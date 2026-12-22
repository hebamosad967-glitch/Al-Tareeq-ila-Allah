import { useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";

export interface Page<T> {
  items: T[];
  total: number;
  hasMore: boolean;
}

/**
 * قائمة بترقيم offset/limit مع زر «عرض المزيد».
 * key لازم يتغير مع أي فلتر حتى تُعاد القائمة من الأول.
 */
export function usePaged<T>(
  key: unknown[],
  fetchPage: (offset: number) => Promise<Page<T>>,
  enabled = true
) {
  const q = useInfiniteQuery({
    queryKey: key,
    enabled,
    retry: false,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    getNextPageParam: (last, all) =>
      last.hasMore ? all.reduce((n, p) => n + p.items.length, 0) : undefined,
  });
  const items = useMemo(
    () => q.data?.pages.flatMap(p => p.items) ?? [],
    [q.data]
  );
  const total = q.data?.pages[0]?.total ?? 0;
  return { ...q, items, total };
}
