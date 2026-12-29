import React, { useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FavoriteButton } from '../components/FavoriteButton';
import { ProductImage } from '../components/ProductImage';
import { formatPrice } from '../services/productApi';
import { useFavorites } from '../state/FavoritesContext';
import { useProducts } from '../state/ProductsContext';
import { RootStackParamList } from '../types/navigation';

type DetailRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;

export function ProductDetailScreen() {
  const route = useRoute<DetailRouteProp>();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const productId = route.params?.productId;
  const sourceRect = route.params?.sourceRect;
  const { getProductById, isLoading } = useProducts();
  const { isFavorite, toggleFavorite, favorites } = useFavorites();

  const product =
    (typeof productId === 'number' ? getProductById(productId) : undefined) ??
    favorites.find((item) => item.id === productId);

  const targetImageRef = useRef<View>(null);
  const hasAnimatedInRef = useRef(false);
  const startTransformRef = useRef({
    x: -width * 0.32,
    y: -60,
    scale: 0.28,
  });

  const imageTranslateX = useRef(new Animated.Value(0)).current;
  const imageTranslateY = useRef(new Animated.Value(0)).current;
  const imageScale = useRef(new Animated.Value(1)).current;
  const imageOpacity = useRef(new Animated.Value(sourceRect ? 0 : 1)).current;
  const contentTranslateY = useRef(new Animated.Value(20)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const isExitingRef = useRef(false);

  const runEnterAnimation = useCallback(
    (x: number, y: number, scale: number) => {
      startTransformRef.current = { x, y, scale };
      imageTranslateX.setValue(x);
      imageTranslateY.setValue(y);
      imageScale.setValue(scale);
      imageOpacity.setValue(1);
      contentTranslateY.setValue(24);
      contentOpacity.setValue(0);

      Animated.parallel([
        Animated.timing(imageTranslateX, {
          toValue: 0,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(imageTranslateY, {
          toValue: 0,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(imageScale, {
          toValue: 1,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(contentTranslateY, {
          toValue: 0,
          duration: 300,
          delay: 60,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 280,
          delay: 60,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [
      imageTranslateX,
      imageTranslateY,
      imageScale,
      imageOpacity,
      contentTranslateY,
      contentOpacity,
    ]
  );

  const handleTargetImageLayout = useCallback(() => {
    if (hasAnimatedInRef.current || !product) return;
    hasAnimatedInRef.current = true;

    const targetNode = targetImageRef.current;
    if (
      sourceRect &&
      targetNode &&
      typeof targetNode.measureInWindow === 'function'
    ) {
      targetNode.measureInWindow((tx, ty, tw, th) => {
        if (tw > 0 && th > 0) {
          const targetCenterX = tx + tw / 2;
          const targetCenterY = ty + th / 2;
          const sourceCenterX = sourceRect.x + sourceRect.width / 2;
          const sourceCenterY = sourceRect.y + sourceRect.height / 2;
          const dx = sourceCenterX - targetCenterX;
          const dy = sourceCenterY - targetCenterY;
          const scale = Math.max(0.15, Math.min(1, sourceRect.height / th));
          runEnterAnimation(dx, dy, scale);
        } else {
          runEnterAnimation(-width * 0.32, -60, 0.28);
        }
      });
      return;
    }

    runEnterAnimation(-width * 0.32, -60, 0.28);
  }, [product, sourceRect, width, runEnterAnimation]);

  const handleBack = useCallback(() => {
    if (isExitingRef.current || !product) {
      navigation.goBack();
      return;
    }

    isExitingRef.current = true;
    const { x, y, scale } = startTransformRef.current;

    Animated.parallel([
      Animated.timing(imageTranslateX, {
        toValue: x,
        duration: 280,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(imageTranslateY, {
        toValue: y,
        duration: 280,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(imageScale, {
        toValue: scale,
        duration: 280,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(imageOpacity, {
        toValue: 0.4,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 0,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.goBack();
    });
  }, [
    navigation,
    product,
    imageTranslateX,
    imageTranslateY,
    imageScale,
    imageOpacity,
    contentOpacity,
  ]);

  if (!product && isLoading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>‹ Back</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Product Detail</Text>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#0F766E" />
        </View>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>‹ Back</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Product Detail</Text>
        </View>
        <View style={styles.centered}>
          <Text style={styles.notFoundTitle}>Product not found.</Text>
          <Text style={styles.notFoundSubtitle}>
            Please return to the product list and try again.
          </Text>
        </View>
      </View>
    );
  }

  const favorite = isFavorite(product.id);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹ Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Product Detail</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
      <View style={styles.imageWrapper}>
        <View
          ref={targetImageRef}
          collapsable={false}
          onLayout={handleTargetImageLayout}
          style={styles.animatedImageContainer}
        >
          <Animated.View
            style={[
              styles.animatedImageContainer,
              {
                opacity: imageOpacity,
                transform: [
                  { translateX: imageTranslateX },
                  { translateY: imageTranslateY },
                  { scale: imageScale },
                ],
              },
            ]}
          >
            <ProductImage
              uri={product.image}
              title={product.title}
              style={styles.image}
            />
          </Animated.View>
        </View>
      </View>

      <Animated.View
        style={[
          styles.details,
          {
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslateY }],
          },
        ]}
      >
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{product.category}</Text>
        </View>

        <Text style={styles.title} accessibilityRole="header">
          {product.title}
        </Text>

        <Text style={styles.price}>{formatPrice(product.price)}</Text>

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.description}>{product.description}</Text>

        <View style={styles.buttonContainer}>
          <FavoriteButton
            testID="detail-favorite-button"
            variant="full"
            isFavorite={favorite}
            onPress={() => toggleFavorite(product)}
            productTitle={product.title}
          />
        </View>
      </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  notFoundSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  imageWrapper: {
    backgroundColor: '#F9FAFB',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    zIndex: 10,
  },
  animatedImageContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: 260,
  },
  details: {
    padding: 20,
    gap: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#047857',
    textTransform: 'capitalize',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 28,
  },
  price: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F766E',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginTop: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4B5563',
  },
  backButton: {
    paddingVertical: 6,
    paddingRight: 12,
  },
  backButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#0F766E',
  },
  buttonContainer: {
    marginTop: 16,
  },
});
