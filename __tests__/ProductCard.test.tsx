import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProductCard } from '../src/components/ProductCard';
import { Product } from '../src/types/product';

const product: Product = {
  id: 1,
  title: 'Canvas Tote Bag',
  price: 24.5,
  description: 'Simple tote.',
  category: "women's clothing",
  image: 'https://example.com/tote.jpg',
};

describe('ProductCard', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('invokes onPress with undefined when fallback timer fires before measureInWindow', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <ProductCard
        product={product}
        isFavorite={false}
        onPress={onPress}
        onToggleFavorite={jest.fn()}
      />
    );

    fireEvent.press(getByText('Canvas Tote Bag'));
    jest.advanceTimersByTime(40);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(undefined);
  });

  it('invokes onToggleFavorite when heart button is pressed', () => {
    const onToggleFavorite = jest.fn();
    const { getByTestId } = render(
      <ProductCard
        product={product}
        isFavorite={false}
        onPress={jest.fn()}
        onToggleFavorite={onToggleFavorite}
      />
    );

    fireEvent.press(getByTestId('favorite-toggle-1'));
    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  });
});
