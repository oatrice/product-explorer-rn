import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ProductDetailScreen } from '../src/screens/ProductDetailScreen';
import { FavoritesProvider } from '../src/state/FavoritesContext';
import { ProductsProvider } from '../src/state/ProductsContext';
import * as productApi from '../src/services/productApi';
import { Product } from '../src/types/product';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
}));

const sampleProduct: Product = {
  id: 7,
  title: 'Gold Bracelet',
  price: 199.99,
  description: 'Minimalist gold bracelet.',
  category: 'jewelery',
  image: 'https://fakestoreapi.com/img/7.jpg',
};

const mockGoBack = jest.fn();
let mockRouteParams: { productId?: number; sourceRect?: { x: number; y: number; width: number; height: number } } = {
  productId: 7,
};

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useRoute: () => ({ params: mockRouteParams }),
    useNavigation: () => ({
      setOptions: jest.fn(),
      goBack: mockGoBack,
    }),
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('ProductDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRouteParams = { productId: 7 };
    jest.spyOn(productApi, 'fetchProducts').mockResolvedValue([sampleProduct]);
  });

  it('displays product details and toggles favorite state', async () => {
    const { getByText, getByTestId } = render(
      <FavoritesProvider>
        <ProductsProvider>
          <ProductDetailScreen />
        </ProductsProvider>
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(getByText('Gold Bracelet')).toBeTruthy();
      expect(getByText('$199.99')).toBeTruthy();
      expect(getByText('Minimalist gold bracelet.')).toBeTruthy();
      expect(getByText('jewelery')).toBeTruthy();
    });

    const favBtn = getByTestId('detail-favorite-button');
    expect(getByText('Add to Favorites')).toBeTruthy();

    fireEvent.press(favBtn);
    expect(getByText('Remove from Favorites')).toBeTruthy();

    fireEvent.press(favBtn);
    expect(getByText('Add to Favorites')).toBeTruthy();
  });

  it('renders not found message and navigates back when product is missing', async () => {
    mockRouteParams = { productId: 999 };
    const { getByText, getByRole } = render(
      <FavoritesProvider>
        <ProductsProvider>
          <ProductDetailScreen />
        </ProductsProvider>
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(getByText('Product not found.')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: 'Go back' }));
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });
});
