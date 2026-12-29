import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { fetchProducts } from '../services/productApi';
import { Product } from '../types/product';

interface ProductsContextValue {
  products: Product[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refreshError: string | null;
  loadProducts: () => Promise<void>;
  refreshProducts: () => Promise<void>;
  getProductById: (productId: number) => Product | undefined;
}

const ProductsContext = createContext<ProductsContextValue | undefined>(undefined);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setRefreshError(null);
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load products. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const data = await fetchProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to refresh products. Please try again.';
      setRefreshError(message);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const getProductById = useCallback(
    (productId: number) => products.find((item) => item.id === productId),
    [products]
  );

  const value = useMemo(
    () => ({
      products,
      isLoading,
      isRefreshing,
      error,
      refreshError,
      loadProducts,
      refreshProducts,
      getProductById,
    }),
    [
      products,
      isLoading,
      isRefreshing,
      error,
      refreshError,
      loadProducts,
      refreshProducts,
      getProductById,
    ]
  );

  return (
    <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
  );
}

export function useProducts(): ProductsContextValue {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return ctx;
}
