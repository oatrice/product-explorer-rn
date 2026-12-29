import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProductImage } from '../src/components/ProductImage';

describe('ProductImage', () => {
  it('renders a placeholder fallback when the image fails to load', () => {
    const { getByTestId, queryByTestId } = render(
      <ProductImage uri="https://invalid.example/broken.jpg" title="Broken Product" />
    );

    expect(queryByTestId('product-image-fallback')).toBeNull();
    fireEvent(getByTestId('product-image'), 'error');
    expect(getByTestId('product-image-fallback')).toBeTruthy();
  });
});
