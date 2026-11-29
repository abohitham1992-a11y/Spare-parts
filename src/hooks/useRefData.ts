import { useEffect, useState } from 'react';
import { fetchCategories, fetchLocations } from '@/lib/api';
import type { CategoryRow, LocationRow } from '@/types';

interface RefData {
  categories: CategoryRow[];
  locations: LocationRow[];
  loading: boolean;
  error: string | null;
}

export function useRefData(): RefData {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchLocations()])
      .then(([cats, locs]) => {
        if (!active) return;
        setCategories(cats);
        setLocations(locs);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Failed to load reference data');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { categories, locations, loading, error };
}
