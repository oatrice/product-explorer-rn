import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types/product';

export const FAVORITES_STORAGE_KEY = '@product_explorer/favorites_v1';

interface FavoritesContextValue {
  favorites: Product[];
  isHydrated: boolean;
  isFavorite: (productId: number) => boolean;
  addFavorite: (product: Product) => void;
  removeFavorite: (productId: number) => void;
  toggleFavorite: (product: Product) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

function deduplicateProducts(items: Product[]): Product[] {
  const seen = new Set<number>();
  const unique: Product[] = [];
  for (const item of items) {
    if (item && typeof item.id === 'number' && !seen.has(item.id)) {
      seen.add(item.id);
      unique.push(item);
    }
  }
  return unique;
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const hasUserMutatedRef = useRef(false);
  const shouldPersistRef = useRef(false);
  const removedBeforeHydrationRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      try {
        const raw = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const storedFavorites = deduplicateProducts(parsed);
            const removedIds = new Set(removedBeforeHydrationRef.current);
            setFavorites((prev) => {
              if (!hasUserMutatedRef.current) {
                return storedFavorites;
              }
              // Keep user mutations made before hydration finished, but respect
              // explicit removals/toggle-offs that happened before hydration.
              const mergedStored = removedIds.size > 0
                ? storedFavorites.filter((item) => !removedIds.has(item.id))
                : storedFavorites;
              return deduplicateProducts([...prev, ...mergedStored]);
            });
          }
        }
      } catch {
        // Ignore malformed storage and keep an empty, usable in-memory state.
      } finally {
        removedBeforeHydrationRef.current.clear();
        shouldPersistRef.current = true;
        if (mounted) {
          setIsHydrated(true);
        }
      }
    };

    hydrate();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!shouldPersistRef.current) return;

    const persist = async () => {
      try {
        await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      } catch {
        // Ignore persistence errors to avoid crashing the app.
      }
    };

    persist();
  }, [favorites]);

  const addFavorite = useCallback((product: Product) => {
    hasUserMutatedRef.current = true;
    if (!shouldPersistRef.current) {
      removedBeforeHydrationRef.current.delete(product.id);
    }
    setFavorites((prev) => {
      if (prev.some((item) => item.id === product.id)) {
        return prev;
      }
      return [...prev, product];
    });
  }, []);

  const removeFavorite = useCallback((productId: number) => {
    hasUserMutatedRef.current = true;
    if (!shouldPersistRef.current) {
      removedBeforeHydrationRef.current.add(productId);
    }
    setFavorites((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const toggleFavorite = useCallback((product: Product) => {
    hasUserMutatedRef.current = true;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (!shouldPersistRef.current) {
        if (exists) {
          removedBeforeHydrationRef.current.add(product.id);
        } else {
          removedBeforeHydrationRef.current.delete(product.id);
        }
      }
      const next = exists ? prev.filter((item) => item.id !== product.id) : [...prev, product];
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (productId: number) => favorites.some((item) => item.id === productId),
    [favorites]
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      isHydrated,
      isFavorite,
      addFavorite,
      removeFavorite,
      toggleFavorite,
    }),
    [favorites, isHydrated, isFavorite, addFavorite, removeFavorite, toggleFavorite]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
}
