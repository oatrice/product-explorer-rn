import { Product } from '../types/product';

export const PRODUCTS_API_URL = 'https://fakestoreapi.com/products';

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(PRODUCTS_API_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch products (HTTP ${response.status})`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('Invalid products response format');
  }

  return data as Product[];
}
