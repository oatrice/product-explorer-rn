import React, { useEffect, useRef } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatPrice } from '../services/productApi';
import { ImageRect } from '../types/navigation';
import { Product } from '../types/product';
import { FavoriteButton } from './FavoriteButton';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onPress: (sourceRect?: ImageRect) => void;
  onToggleFavorite: () => void;
}

export function ProductCard({
  product,
  isFavorite,
  onPress,
  onToggleFavorite,
}: ProductCardProps) {
  const imageContainerRef = useRef<View>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, []);

  const handlePress = () => {
    const node = imageContainerRef.current;
    if (node && typeof node.measureInWindow === 'function') {
      let didNavigate = false;
      if (fallbackTimerRef.current !== null) {
        clearTimeout(fallbackTimerRef.current);
      }
      fallbackTimerRef.current = setTimeout(() => {
        fallbackTimerRef.current = null;
        if (!didNavigate) {
          didNavigate = true;
          onPress(undefined);
        }
      }, 32);

      node.measureInWindow((x, y, width, height) => {
        if (didNavigate) return;
        didNavigate = true;
        if (fallbackTimerRef.current !== null) {
          clearTimeout(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
        if (width > 0 && height > 0) {
          onPress({ x, y, width, height });
        } else {
          onPress(undefined);
        }
      });
      return;
    }
    onPress(undefined);
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${product.title}, ${formatPrice(product.price)}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View ref={imageContainerRef} collapsable={false}>
        <ProductImage
          uri={product.image}
          title={product.title}
          style={styles.image}
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
      </View>
      <FavoriteButton
        testID={`favorite-toggle-${product.id}`}
        isFavorite={isFavorite}
        onPress={onToggleFavorite}
        productTitle={product.title}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  cardPressed: {
    opacity: 0.9,
    backgroundColor: '#F9FAFB',
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 8,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  category: {
    fontSize: 11,
    color: '#6B7280',
    textTransform: 'capitalize',
    fontWeight: '500',
  },
  title: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
    lineHeight: 20,
  },
  price: {
    fontSize: 16,
    color: '#0F766E',
    fontWeight: '700',
    marginTop: 2,
  },
});
