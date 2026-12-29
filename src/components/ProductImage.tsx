import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageStyle,
  StyleProp,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface ProductImageProps {
  uri: string;
  title: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: 'contain' | 'cover';
}

export function ProductImage({
  uri,
  title,
  style,
  resizeMode = 'contain',
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [uri]);

  if (!uri || hasError) {
    return (
      <View
        testID="product-image-fallback"
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${title} image unavailable`}
        style={[styles.fallback, style]}
      >
        <Text style={styles.fallbackIcon}>🛍️</Text>
        <Text style={styles.fallbackText}>No image</Text>
      </View>
    );
  }

  return (
    <Image
      testID="product-image"
      source={{ uri }}
      style={[styles.image, style]}
      resizeMode={resizeMode}
      onError={() => setHasError(true)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={title}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: '#FFFFFF',
  },
  fallback: {
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 8,
  },
  fallbackIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  fallbackText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
});
