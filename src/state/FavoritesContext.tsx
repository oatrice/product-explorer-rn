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
  const shouldPersistRef = useRef(false);
  const hasUserMutatedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const stored = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
        if (!isMounted || !stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const storedFavorites = deduplicateProducts(parsed as Product[]);
          if (hasUserMutatedRef.current) {
            // User already changed favorites before storage finished loading.
            // Merge stored items into current state so we don't lose old favorites.
            setFavorites((prev) => deduplicateProducts([...prev, ...storedFavorites]));
          } else {
            setFavorites(storedFavorites);
          }
        }
      } catch {
        // Ignore corrupted or unavailable storage and keep empty in-memory list
      } finally {
        if (isMounted) {
          shouldPersistRef.current = true;
          setIsHydrated(true);
        }
      }
    }

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!shouldPersistRef.current) return;
    void AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites)).catch(
      () => {
        // Persistence errors must not crash the app; in-memory state remains authoritative
      }
    );
  }, [favorites]);

  const addFavorite = useCallback((product: Product) => {
    hasUserMutatedRef.current = true;
    shouldPersistRef.current = true;
    setFavorites((prev) => {
      if (prev.some((item) => item.id === product.id)) {
        return prev;
      }
      return [...prev, product];
    });
  }, []);

  const removeFavorite = useCallback((productId: number) => {
    hasUserMutatedRef.current = true;
    shouldPersistRef.current = true;
    setFavorites((prev) => {
      const next = prev.filter((item) => item.id !== productId);
      return next.length === prev.length ? prev : next;
    });
  }, []);

  const toggleFavorite = useCallback((product: Product) => {
    hasUserMutatedRef.current = true;
    shouldPersistRef.current = true;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      return exists
        ? prev.filter((item) => item.id !== product.id)
        : [...prev, product];
    });
  }, []);

  const isFavorite = useCallback(
    (productId: number) => favorites.some((item) => item.id === productId),
    [favorites]
  );

  const value = useMemo(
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

  return (
    <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return ctx;
}
