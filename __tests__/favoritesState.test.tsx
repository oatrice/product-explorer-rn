import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FavoritesProvider,
  useFavorites,
  FAVORITES_STORAGE_KEY,
} from '../src/state/FavoritesContext';
import { Product } from '../src/types/product';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

const productA: Product = {
  id: 1,
  title: 'Product A',
  price: 19.99,
  description: 'Description A',
  category: 'electronics',
  image: 'https://example.com/a.jpg',
};

const productB: Product = {
  id: 2,
  title: 'Product B',
  price: 29.99,
  description: 'Description B',
  category: 'jewelery',
  image: 'https://example.com/b.jpg',
};

function Consumer() {
  const { favorites, addFavorite, removeFavorite, toggleFavorite, isFavorite } =
    useFavorites();

  return (
    <View>
      <Text testID="count">{favorites.length}</Text>
      <Text testID="isFavA">{String(isFavorite(productA.id))}</Text>
      <Text testID="ids">{favorites.map((p) => p.id).join(',')}</Text>
      <TouchableOpacity testID="addA" onPress={() => addFavorite(productA)} />
      <TouchableOpacity testID="addB" onPress={() => addFavorite(productB)} />
      <TouchableOpacity testID="removeA" onPress={() => removeFavorite(productA.id)} />
      <TouchableOpacity testID="toggleA" onPress={() => toggleFavorite(productA)} />
    </View>
  );
}

describe('FavoritesContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
  });

  it('adds, deduplicates, removes, and toggles favorites', async () => {
    const { getByTestId } = render(
      <FavoritesProvider>
        <Consumer />
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalledWith(FAVORITES_STORAGE_KEY);
    });

    expect(getByTestId('count').props.children).toBe(0);
    expect(getByTestId('isFavA').props.children).toBe('false');

    fireEvent.press(getByTestId('addA'));
    expect(getByTestId('count').props.children).toBe(1);
    expect(getByTestId('isFavA').props.children).toBe('true');

    // Adding the same product twice must NOT duplicate it
    fireEvent.press(getByTestId('addA'));
    expect(getByTestId('count').props.children).toBe(1);
    expect(getByTestId('ids').props.children).toBe('1');

    fireEvent.press(getByTestId('addB'));
    expect(getByTestId('count').props.children).toBe(2);
    expect(getByTestId('ids').props.children).toBe('1,2');

    fireEvent.press(getByTestId('removeA'));
    expect(getByTestId('count').props.children).toBe(1);
    expect(getByTestId('isFavA').props.children).toBe('false');
    expect(getByTestId('ids').props.children).toBe('2');

    fireEvent.press(getByTestId('toggleA'));
    expect(getByTestId('count').props.children).toBe(2);
    expect(getByTestId('isFavA').props.children).toBe('true');

    fireEvent.press(getByTestId('toggleA'));
    expect(getByTestId('count').props.children).toBe(1);
    expect(getByTestId('isFavA').props.children).toBe('false');
  });

  it('hydrates persisted favorites from AsyncStorage', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([productA]));

    const { getByTestId } = render(
      <FavoritesProvider>
        <Consumer />
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(getByTestId('count').props.children).toBe(1);
    });
    expect(getByTestId('ids').props.children).toBe('1');
  });

  it('persists updated favorites to AsyncStorage', async () => {
    const { getByTestId } = render(
      <FavoritesProvider>
        <Consumer />
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalled();
    });

    fireEvent.press(getByTestId('addA'));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        FAVORITES_STORAGE_KEY,
        JSON.stringify([productA])
      );
    });
  });

  it('handles corrupted AsyncStorage JSON gracefully without crashing', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('{bad-json');

    const { getByTestId } = render(
      <FavoritesProvider>
        <Consumer />
      </FavoritesProvider>
    );

    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalled();
    });
    expect(getByTestId('count').props.children).toBe(0);
  });

  it('does not resurrect an item removed before hydration completes', async () => {
    let resolveGetItem: (value: string | null) => void = () => {};
    (AsyncStorage.getItem as jest.Mock).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveGetItem = resolve;
        })
    );

    const { getByTestId } = render(
      <FavoritesProvider>
        <Consumer />
      </FavoritesProvider>
    );

    // User removes A before storage has loaded.
    fireEvent.press(getByTestId('removeA'));

    // Storage finishes loading and contains A and B.
    resolveGetItem(JSON.stringify([productA, productB]));

    await waitFor(() => {
      expect(getByTestId('ids').props.children).toBe('2');
    });
    expect(getByTestId('isFavA').props.children).toBe('false');
  });

  it('does not resurrect an item toggled off before hydration completes', async () => {
    let resolveGetItem: (value: string | null) => void = () => {};
    (AsyncStorage.getItem as jest.Mock).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveGetItem = resolve;
        })
    );

    const { getByTestId } = render(
      <FavoritesProvider>
        <Consumer />
      </FavoritesProvider>
    );

    // User toggles A on then off before storage has loaded.
    fireEvent.press(getByTestId('toggleA'));
    fireEvent.press(getByTestId('toggleA'));

    // Storage finishes loading and contains A and B.
    resolveGetItem(JSON.stringify([productA, productB]));

    await waitFor(() => {
      expect(getByTestId('ids').props.children).toBe('2');
    });
    expect(getByTestId('isFavA').props.children).toBe('false');
  });
});
