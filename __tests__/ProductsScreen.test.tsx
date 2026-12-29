import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { ProductsScreen } from '../src/screens/ProductsScreen';
import { FavoritesProvider } from '../src/state/FavoritesContext';
import { ProductsProvider } from '../src/state/ProductsContext';
import * as productApi from '../src/services/productApi';
import { Product } from '../src/types/product';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
}));

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({ navigate: mockNavigate }),
  };
});

const sampleProducts: Product[] = [
  {
    id: 1,
    title: 'Classic Cotton Shirt',
    price: 29.5,
    description: 'Soft cotton shirt.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/1.jpg',
  },
  {
    id: 2,
    title: 'Wireless Headphones',
    price: 120,
    description: 'Noise cancelling.',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/2.jpg',
  },
];

function renderWithProviders() {
  return render(
    <FavoritesProvider>
      <ProductsProvider>
        <ProductsScreen />
      </ProductsProvider>
    </FavoritesProvider>
  );
}

describe('ProductsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading indicator then renders products from mocked API', async () => {
    jest.spyOn(productApi, 'fetchProducts').mockResolvedValueOnce(sampleProducts);

    const { getByTestId, getByText } = renderWithProviders();

    expect(getByTestId('products-loading')).toBeTruthy();

    await waitFor(() => {
      expect(getByText('Classic Cotton Shirt')).toBeTruthy();
      expect(getByText('$29.50')).toBeTruthy();
      expect(getByText('Wireless Headphones')).toBeTruthy();
      expect(getByText('$120.00')).toBeTruthy();
    });
  });

  it('shows empty state when API returns an empty list', async () => {
    jest.spyOn(productApi, 'fetchProducts').mockResolvedValueOnce([]);

    const { getByText } = renderWithProviders();

    await waitFor(() => {
      expect(getByText('No products available.')).toBeTruthy();
    });
  });

  it('shows error state and retries when Retry button is pressed', async () => {
    const fetchSpy = jest
      .spyOn(productApi, 'fetchProducts')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(sampleProducts);

    const { getByText } = renderWithProviders();

    await waitFor(() => {
      expect(getByText('Network down')).toBeTruthy();
    });

    fireEvent.press(getByText('Retry'));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(getByText('Classic Cotton Shirt')).toBeTruthy();
    });
  });

  it('filters products by search query and category', async () => {
    jest.spyOn(productApi, 'fetchProducts').mockResolvedValueOnce(sampleProducts);

    const { getByPlaceholderText, getByRole, getByText, queryByText } =
      renderWithProviders();

    await waitFor(() => {
      expect(getByText('Classic Cotton Shirt')).toBeTruthy();
    });

    // Category filter
    fireEvent.press(getByRole('tab', { name: 'electronics' }));
    expect(getByText('Wireless Headphones')).toBeTruthy();
    expect(queryByText('Classic Cotton Shirt')).toBeNull();

    // Reset category to All and search
    fireEvent.press(getByRole('tab', { name: 'All' }));
    fireEvent.changeText(getByPlaceholderText('Search products...'), 'shirt');
    expect(getByText('Classic Cotton Shirt')).toBeTruthy();
    expect(queryByText('Wireless Headphones')).toBeNull();

    // Clear search box using clear button
    fireEvent.press(getByRole('button', { name: 'Clear search' }));
    expect(getByText('Wireless Headphones')).toBeTruthy();
    expect(getByText('Classic Cotton Shirt')).toBeTruthy();
  });

  it('navigates to ProductDetail when a product is tapped', async () => {
    jest.spyOn(productApi, 'fetchProducts').mockResolvedValueOnce(sampleProducts);

    const { getByText } = renderWithProviders();

    await waitFor(() => {
      expect(getByText('Classic Cotton Shirt')).toBeTruthy();
    });

    fireEvent.press(getByText('Classic Cotton Shirt'));
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        'ProductDetail',
        expect.objectContaining({ productId: 1 })
      );
    });
  });
});
