import React, { useCallback, useRef, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { ProductDetailScreen } from './src/screens/ProductDetailScreen';
import { ProductsScreen } from './src/screens/ProductsScreen';
import { FavoritesProvider, useFavorites } from './src/state/FavoritesContext';
import { ProductsProvider } from './src/state/ProductsContext';
import { RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

type TabKey = 'Products' | 'Favorites';

function TabIcon({
  symbol,
  focused,
}: {
  symbol: string;
  focused: boolean;
}) {
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <Text
        style={[
          styles.iconText,
          focused ? styles.iconTextActive : styles.iconTextInactive,
        ]}
      >
        {symbol}
      </Text>
    </View>
  );
}

function HomeTabs() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { favorites } = useFavorites();
  const pagerRef = useRef<ScrollView>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('Products');

  const goToTab = useCallback(
    (tab: TabKey) => {
      const index = tab === 'Products' ? 0 : 1;
      setActiveTab(tab);
      pagerRef.current?.scrollTo({ x: index * width, animated: true });
    },
    [width]
  );

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const pageIndex = Math.round(offsetX / width);
      setActiveTab(pageIndex === 1 ? 'Favorites' : 'Products');
    },
    [width]
  );

  const isProductsActive = activeTab === 'Products';
  const isFavoritesActive = activeTab === 'Favorites';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{activeTab}</Text>
      </View>

      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        style={styles.pager}
      >
        <View style={{ width, flex: 1 }}>
          <ProductsScreen />
        </View>
        <View style={{ width, flex: 1 }}>
          <FavoritesScreen />
        </View>
      </ScrollView>

      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <Pressable
          onPress={() => goToTab('Products')}
          accessibilityRole="tab"
          accessibilityState={{ selected: isProductsActive }}
          style={styles.tabItem}
        >
          <TabIcon symbol="🛍" focused={isProductsActive} />
          <Text
            style={[
              styles.tabLabel,
              isProductsActive ? styles.tabLabelActive : styles.tabLabelInactive,
            ]}
          >
            Products
          </Text>
        </Pressable>

        <Pressable
          onPress={() => goToTab('Favorites')}
          accessibilityRole="tab"
          accessibilityState={{ selected: isFavoritesActive }}
          style={styles.tabItem}
        >
          <View>
            <TabIcon symbol={isFavoritesActive ? '♥' : '♡'} focused={isFavoritesActive} />
            {favorites.length > 0 && (
              <View style={styles.badgeContainer}>
                <Text style={styles.badgeText}>{favorites.length}</Text>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.tabLabel,
              isFavoritesActive ? styles.tabLabelActive : styles.tabLabelInactive,
            ]}
          >
            Favorites
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <FavoritesProvider>
        <ProductsProvider>
          <NavigationContainer>
            <Stack.Navigator>
              <Stack.Screen
                name="Home"
                component={HomeTabs}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="ProductDetail"
                component={ProductDetailScreen}
                options={{
                  title: 'Product Detail',
                  headerBackTitle: 'Back',
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </ProductsProvider>
      </FavoritesProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 52,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  pager: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginHorizontal: 8,
  },
  iconPill: {
    width: 56,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  iconPillActive: {
    backgroundColor: '#CCFBF1',
  },
  iconText: {
    fontSize: 18,
    lineHeight: 20,
  },
  iconTextActive: {
    color: '#0F766E',
    opacity: 1,
  },
  iconTextInactive: {
    color: '#6B7280',
    opacity: 0.65,
  },
  tabLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#0F766E',
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: '#6B7280',
    fontWeight: '500',
  },
  badgeContainer: {
    position: 'absolute',
    top: -4,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
