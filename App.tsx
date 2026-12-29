import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { ProductDetailScreen } from './src/screens/ProductDetailScreen';
import { ProductsScreen } from './src/screens/ProductsScreen';
import { FavoritesProvider, useFavorites } from './src/state/FavoritesContext';
import { ProductsProvider } from './src/state/ProductsContext';
import { HomeTabParamList, RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<HomeTabParamList>();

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
  const { favorites } = useFavorites();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerTitleStyle: { fontWeight: '700', color: '#111827' },
        tabBarActiveTintColor: '#0F766E',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabItem,
        tabBarLabel: ({ focused, color, children }) => (
          <Text
            style={[
              styles.tabLabel,
              { color },
              focused ? styles.tabLabelActive : styles.tabLabelInactive,
            ]}
          >
            {children}
          </Text>
        ),
      }}
    >
      <Tabs.Screen
        name="Products"
        component={ProductsScreen}
        options={{
          title: 'Products',
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="🛍" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: 'Favorites',
          tabBarBadge: favorites.length > 0 ? favorites.length : undefined,
          tabBarBadgeStyle: styles.badge,
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol={focused ? '♥' : '♡'} focused={focused} />
          ),
        }}
      />
    </Tabs.Navigator>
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
  tabBar: {
    height: 68,
    paddingTop: 6,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  tabItem: {
    borderRadius: 12,
    marginHorizontal: 8,
  },
  iconPill: {
    minWidth: 52,
    height: 30,
    borderRadius: 15,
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
    fontWeight: '700',
  },
  tabLabelInactive: {
    fontWeight: '500',
  },
  badge: {
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
