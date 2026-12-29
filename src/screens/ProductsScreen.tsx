import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { ProductCard } from '../components/ProductCard';
import { useFavorites } from '../state/FavoritesContext';
import { useProducts } from '../state/ProductsContext';
import { RootStackParamList } from '../types/navigation';

type ProductsNavProp = NativeStackNavigationProp<RootStackParamList>;

const ALL_CATEGORY = 'All';

export function ProductsScreen() {
  const navigation = useNavigation<ProductsNavProp>();
  const {
    products,
    isLoading,
    isRefreshing,
    error,
    refreshError,
    loadProducts,
    refreshProducts,
  } = useProducts();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);

  const categories = useMemo(() => {
    const valid = products
      .map((item) => item.category)
      .filter((category): category is string => typeof category === 'string' && category.length > 0);
    return [ALL_CATEGORY, ...Array.from(new Set(valid))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const title = typeof item.title === 'string' ? item.title.toLowerCase() : '';
      const category = typeof item.category === 'string' ? item.category.toLowerCase() : '';
      const matchesCategory =
        selectedCategory === ALL_CATEGORY || item.category === selectedCategory;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        title.includes(normalizedQuery) ||
        category.includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  if (isLoading && products.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator
          testID="products-loading"
          size="large"
          color="#0F766E"
          accessibilityLabel="Loading products"
        />
        <Text style={styles.helperText}>Loading products...</Text>
      </View>
    );
  }

  if (error && products.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Could not load products</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Pressable
          onPress={() => void loadProducts()}
          accessibilityRole="button"
          accessibilityLabel="Retry loading products"
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
        >
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search products..."
            placeholderTextColor="#9CA3AF"
            accessibilityLabel="Search products"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <Pressable
              testID="search-clear-button"
              onPress={() => setSearchQuery('')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              style={({ pressed }) => [
                styles.searchClearButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.searchClearText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      {categories.length > 1 && (
        <CategoryFilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      )}

      {refreshError && (
        <View style={styles.refreshBanner} accessibilityRole="alert">
          <Text style={styles.refreshBannerText}>
            Refresh failed: {refreshError}
          </Text>
          <Pressable
            onPress={() => void refreshProducts()}
            accessibilityRole="button"
            accessibilityLabel="Retry refreshing products"
          >
            <Text style={styles.refreshBannerAction}>Retry</Text>
          </Pressable>
        </View>
      )}

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={
          filteredProducts.length === 0 ? styles.emptyContainer : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void refreshProducts()}
            tintColor="#0F766E"
          />
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            isFavorite={isFavorite(item.id)}
            onPress={(sourceRect) =>
              navigation.navigate('ProductDetail', {
                productId: item.id,
                sourceRect,
              })
            }
            onToggleFavorite={() => toggleFavorite(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              {products.length === 0
                ? 'No products available.'
                : 'No products match your filter.'}
            </Text>
            {products.length > 0 && (
              <Pressable
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCategory(ALL_CATEGORY);
                }}
                accessibilityRole="button"
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>Clear filters</Text>
              </Pressable>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F3F4F6',
    gap: 12,
  },
  helperText: {
    fontSize: 15,
    color: '#4B5563',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  errorMessage: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 44,
    minWidth: 120,
    backgroundColor: '#111827',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 4,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  searchBox: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingLeft: 14,
    paddingRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#111827',
  },
  searchClearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E7EB',
  },
  searchClearText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  refreshBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 8,
  },
  refreshBannerText: {
    flex: 1,
    fontSize: 13,
    color: '#B91C1C',
  },
  refreshBannerAction: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B',
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 24,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
  },
  clearButton: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
});
