import { fetchProducts, PRODUCTS_API_URL } from '../src/services/productApi';
import { Product } from '../src/types/product';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 109.95,
    description: 'Durable everyday backpack.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/1.jpg',
  },
];

describe('fetchProducts', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.resetAllMocks();
  });

  it('returns parsed products on successful 200 response', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockProducts,
    } as Response);

    const result = await fetchProducts();

    expect(globalThis.fetch).toHaveBeenCalledWith(PRODUCTS_API_URL);
    expect(result).toEqual(mockProducts);
  });

  it('returns an empty array when API responds with []', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    } as Response);

    const result = await fetchProducts();

    expect(result).toEqual([]);
  });

  it('throws an error on non-OK HTTP status', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    } as Response);

    await expect(fetchProducts()).rejects.toThrow('Failed to fetch products (HTTP 500)');
  });

  it('throws when fetch rejects due to network failure', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('Network request failed'));

    await expect(fetchProducts()).rejects.toThrow('Network request failed');
  });

  it('throws when payload is not an array', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ invalid: true }),
    } as Response);

    await expect(fetchProducts()).rejects.toThrow('Invalid products response format');
  });
});
