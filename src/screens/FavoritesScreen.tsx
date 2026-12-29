import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ProductCard } from '../components/ProductCard';
import { TabSwipeContainer } from '../components/TabSwipeContainer';
import { useFavorites } from '../state/FavoritesContext';
import { HomeTabParamList, RootStackParamList } from '../types/navigation';

type FavoritesNavProp = NativeStackNavigationProp<RootStackParamList> & {
  navigate: (screen: keyof HomeTabParamList) => void;
};

export function FavoritesScreen() {
  const navigation = useNavigation<FavoritesNavProp>();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();

  return (
    <TabSwipeContainer onSwipeRight={() => navigation.navigate('Products')}>
      <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={
          favorites.length === 0 ? styles.emptyContainer : styles.listContent
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            isFavorite={isFavorite(item.id)}
            onPress={() =>
              navigation.navigate('ProductDetail', { productId: item.id })
            }
            onToggleFavorite={() => toggleFavorite(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>♡</Text>
            <Text style={styles.emptyTitle}>No favorite products yet.</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart icon on any product to save it here.
            </Text>
          </View>
        }
      />
      </View>
    </TabSwipeContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  listContent: {
    paddingTop: 12,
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
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
