import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  const isMountedRef = useRef(true);
  const activeRequestIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadProducts = useCallback(async () => {
    const requestId = ++activeRequestIdRef.current;
    setIsLoading(true);
    setIsRefreshing(false);
    setError(null);
    setRefreshError(null);
    try {
      const data = await fetchProducts();
      if (!isMountedRef.current || requestId !== activeRequestIdRef.current) return;
      setProducts(data);
    } catch (err) {
      if (!isMountedRef.current || requestId !== activeRequestIdRef.current) return;
      const message =
        err instanceof Error ? err.message : 'Unable to load products. Please try again.';
      setError(message);
    } finally {
      if (isMountedRef.current && requestId === activeRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    const requestId = ++activeRequestIdRef.current;
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const data = await fetchProducts();
      if (!isMountedRef.current || requestId !== activeRequestIdRef.current) return;
      setProducts(data);
      setError(null);
    } catch (err) {
      if (!isMountedRef.current || requestId !== activeRequestIdRef.current) return;
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to refresh products. Please try again.';
      setRefreshError(message);
    } finally {
      if (isMountedRef.current && requestId === activeRequestIdRef.current) {
        setIsRefreshing(false);
      }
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
