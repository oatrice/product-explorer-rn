import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { ProductDetailScreen } from './src/screens/ProductDetailScreen';
import { ProductsScreen } from './src/screens/ProductsScreen';
import { FavoritesProvider, useFavorites } from './src/state/FavoritesContext';
import { ProductsProvider } from './src/state/ProductsContext';
import { HomeTabParamList, RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<HomeTabParamList>();

function HomeTabs() {
  const { favorites } = useFavorites();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerTitleStyle: { fontWeight: '700', color: '#111827' },
        tabBarActiveTintColor: '#0F766E',
        tabBarInactiveTintColor: '#6B7280',
      }}
    >
      <Tabs.Screen
        name="Products"
        component={ProductsScreen}
        options={{
          title: 'Products',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 18, color }}>🛍</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: 'Favorites',
          tabBarBadge: favorites.length > 0 ? favorites.length : undefined,
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 18, color }}>♥</Text>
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
