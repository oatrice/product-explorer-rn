# Product Explorer Application

A React Native (Expo + TypeScript) mobile application that lets users browse products from the Fake Store API, view product details, search and filter by category, and manage a persistent list of favorite products.

## Prerequisites

- **Node.js** LTS (v18+ recommended)
- **npm** (bundled with Node.js)
- **iOS Simulator** (macOS + Xcode) or **Android Emulator** (Android Studio) or **Expo Go** on a physical device

## Installation

```bash
npm ci
```

## Run the Application

```bash
# Start Expo dev server
npm start

# Run on Android emulator / device
npm run android

# Run on iOS simulator / device (macOS)
npm run ios
```

## Execute Tests & Type Checking

All automated tests mock API calls and AsyncStorage, so they run fully offline without depending on the live Fake Store API.

```bash
npm run typecheck
npm test
```

## Features Implemented

### Mandatory Requirements
- **Product List Screen:** Fetches `GET https://fakestoreapi.com/products`, renders via `FlatList` (image, title, price), loading indicator, empty state, error state with **Retry** button, pull-to-refresh (preserving existing products and showing an inline banner if refresh fails), and image placeholder fallback on load failure.
- **Product Detail Screen:** Displays the selected product's image, title, price, category, description, and a Favorite toggle button.
- **Favorites Management:** Shared, deduplicated Favorites state (by `product.id`) consistent across all screens, plus a dedicated **Favorites** tab with an informative empty state.
- **Navigation:** Bottom Tab Navigator (`Products`, `Favorites`) nested inside a Native Stack Navigator (`Home`, `ProductDetail`), with a badge showing the favorites count.
- **Automated Tests:** Jest + React Native Testing Library covering product loading, API errors + Retry, empty states, favorites add/remove/deduplication, AsyncStorage persistence, search/category filtering, image fallback, and detail screen toggling.

### Optional Extensions Included
- **Favorites persistence** with `@react-native-async-storage/async-storage` (gracefully handles corrupted/unavailable storage).
- **Product search** by title or category.
- **Category filtering** with horizontal scrollable filter chips (`All` + dynamic categories).
- **Favorite animations** using `Animated` spring/timing scale transitions.
- **Accessibility enhancements** (`accessibilityRole`, `accessibilityLabel`, `accessibilityState`, ≥ 44×44 touch targets).
- **Additional automated tests** covering API edge cases, components, contexts, and screens.

## Libraries Used

- `expo` (`~57.0.17`) — React Native toolchain and runtime
- `react` (`19.2.3`) & `react-native` (`0.86.3`)
- `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs` — Navigation
- `react-native-safe-area-context`, `react-native-screens` — Navigation peer dependencies
- `@react-native-async-storage/async-storage` — Local favorites persistence
- `typescript` (`~6.0.3`) — Strict type safety
- `jest`, `jest-expo`, `@testing-library/react-native` — Unit and component testing

## Project Structure

```text
App.tsx
src/
  components/
    CategoryFilterBar.tsx
    FavoriteButton.tsx
    ProductCard.tsx
    ProductImage.tsx
  screens/
    FavoritesScreen.tsx
    ProductDetailScreen.tsx
    ProductsScreen.tsx
  services/
    productApi.ts
  state/
    FavoritesContext.tsx
    ProductsContext.tsx
  types/
    navigation.ts
    product.ts
__tests__/
  starter.test.ts
  productApi.test.ts
  favoritesState.test.tsx
  ProductImage.test.tsx
  ProductsScreen.test.tsx
  ProductDetailScreen.test.tsx
  FavoritesScreen.test.tsx
```

## Assumptions

- The Fake Store API (`GET https://fakestoreapi.com/products`) returns an array of products matching the `Product` interface (`id`, `title`, `price`, `description`, `category`, `image`).
- Prices are displayed in USD formatted to two decimal places (e.g. `$29.50`).
- `ProductDetail` looks up products from the shared `ProductsContext`, falling back to `FavoritesContext` so persisted favorite items remain viewable even before a fresh product list finishes loading.
- React Context was selected over Redux/Zustand because it is built into React, matches the starter template's zero-extra-dependency setup, and keeps the state surface simple and easy to test.

## Known Limitations

- **No offline product catalog cache:** Only Favorites are persisted to AsyncStorage; the main product list requires network access on first launch.
- **No pagination:** Fake Store API returns the full catalog in a single response (~20 items).
- **Basic search:** Search performs client-side case-insensitive substring matching on title and category.
- **Visual simulator verification:** Automated Jest/RNTL tests and TypeScript strict checks are run in CI/local shell; native emulator screenshots/videos should be captured after starting the app on iOS/Android.
