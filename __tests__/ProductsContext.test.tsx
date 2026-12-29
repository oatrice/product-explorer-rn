import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Text, TouchableOpacity, View } from 'react-native';
import { ProductsProvider, useProducts } from '../src/state/ProductsContext';
import * as productApi from '../src/services/productApi';
import { Product } from '../src/types/product';

const product1: Product = {
  id: 1,
  title: 'Product 1',
  price: 10,
  description: 'Desc 1',
  category: 'electronics',
  image: 'https://example.com/1.jpg',
};

const product2: Product = {
  id: 2,
  title: 'Product 2',
  price: 20,
  description: 'Desc 2',
  category: 'jewelery',
  image: 'https://example.com/2.jpg',
};

function Consumer() {
  const { products, isLoading, isRefreshing, error, refreshError, refreshProducts, loadProducts } =
    useProducts();

  return (
    <View>
      <Text testID="loading">{String(isLoading)}</Text>
      <Text testID="refreshing">{String(isRefreshing)}</Text>
      <Text testID="error">{error ?? ''}</Text>
      <Text testID="refreshError">{refreshError ?? ''}</Text>
      <Text testID="count">{products.length}</Text>
      <Text testID="titles">{products.map((p) => p.title).join(',')}</Text>
      <TouchableOpacity testID="refresh" onPress={() => void refreshProducts()} />
      <TouchableOpacity testID="reload" onPress={() => void loadProducts()} />
    </View>
  );
}

describe('ProductsContext', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('refreshes products and preserves existing items on refresh failure', async () => {
    jest
      .spyOn(productApi, 'fetchProducts')
      .mockResolvedValueOnce([product1])
      .mockResolvedValueOnce([product1, product2])
      .mockRejectedValueOnce(new Error('Refresh offline'));

    const { getByTestId } = render(
      <ProductsProvider>
        <Consumer />
      </ProductsProvider>
    );

    await waitFor(() => {
      expect(getByTestId('count').props.children).toBe(1);
    });

    fireEvent.press(getByTestId('refresh'));
    await waitFor(() => {
      expect(getByTestId('count').props.children).toBe(2);
      expect(getByTestId('refreshing').props.children).toBe('false');
    });

    fireEvent.press(getByTestId('refresh'));
    await waitFor(() => {
      expect(getByTestId('refreshError').props.children).toBe('Refresh offline');
      // Existing products remain intact on refresh failure
      expect(getByTestId('count').props.children).toBe(2);
      expect(getByTestId('refreshing').props.children).toBe('false');
    });
  });

  it('ignores stale responses when a newer request resolves first', async () => {
    let resolveFirst!: (value: Product[]) => void;
    let resolveSecond!: (value: Product[]) => void;

    jest
      .spyOn(productApi, 'fetchProducts')
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecond = resolve;
          })
      );

    const { getByTestId } = render(
      <ProductsProvider>
        <Consumer />
      </ProductsProvider>
    );

    fireEvent.press(getByTestId('refresh'));

    resolveSecond([product2]);
    await waitFor(() => {
      expect(getByTestId('titles').props.children).toBe('Product 2');
    });

    resolveFirst([product1]);
    await waitFor(() => {
      expect(getByTestId('titles').props.children).toBe('Product 2');
    });
  });
});
