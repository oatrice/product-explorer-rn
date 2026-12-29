import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavoritesScreen } from '../src/screens/FavoritesScreen';
import { FavoritesProvider } from '../src/state/FavoritesContext';
import { Product } from '../src/types/product';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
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

const savedProduct: Product = {
  id: 3,
  title: 'Denim Jacket',
  price: 59.99,
  description: 'Classic jacket.',
  category: "men's clothing",
  image: 'https://fakestoreapi.com/img/3.jpg',
};

describe('FavoritesScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows informative empty state when there are no favorites', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const { getByText } = render(
      <FavoritesProvider>
        <FavoritesScreen />
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(getByText('No favorite products yet.')).toBeTruthy();
    });
  });

  it('lists favorite products and allows removing them', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify([savedProduct])
    );

    const { getByText, getByTestId } = render(
      <FavoritesProvider>
        <FavoritesScreen />
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(getByText('Denim Jacket')).toBeTruthy();
      expect(getByText('$59.99')).toBeTruthy();
    });

    fireEvent.press(getByTestId('favorite-toggle-3'));

    await waitFor(() => {
      expect(getByText('No favorite products yet.')).toBeTruthy();
    });
  });
});
