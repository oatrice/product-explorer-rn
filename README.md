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
- **Navigation:** Native Stack Navigator (`Home`, `ProductDetail`). The `Home` screen uses a custom horizontal `Animated.ScrollView` (`pagingEnabled`) for `Products` and `Favorites` synced with a custom bottom tab bar, sliding active pill indicator, and favorites count badge. `ProductDetail` uses `headerShown: false` with a custom JS header (`animation: 'fade'`) so window coordinates align consistently across iOS and Android.
- **Automated Tests:** Jest + React Native Testing Library covering product loading, API errors + Retry, refresh error handling, empty states, favorites add/remove/deduplication, AsyncStorage persistence, search/category filtering + clear button, image fallback, and detail screen transitions/toggling.

### Optional Extensions & Polish Included
- **Favorites persistence** with `@react-native-async-storage/async-storage` (gracefully handles corrupted/unavailable storage and avoids overwriting early user mutations during hydration).
- **Product search** by title or category with a cross-platform clear (`✕`) button.
- **Category filtering** with fixed-height horizontal scrollable filter chips (`All` + dynamic categories, `nestedScrollEnabled` for smooth Android scrolling).
- **Swipe-to-sync tabs & sliding active pill** driven by native-driver `Animated.event` on `scrollX`.
- **Shared-element image transition** using `measureInWindow()` + `onLayout` measurement to expand the tapped product thumbnail into the detail view, with reverse animation on `‹ Back` and Android hardware back.
- **Favorite animations** using `Animated` spring/timing scale transitions.
- **Accessibility enhancements** (`accessibilityRole`, `accessibilityLabel`, `accessibilityState`, ≥ 44×44 touch targets).
- **Defensive hardening:** Unified request-ID & unmount guards across load/refresh, `Number.isFinite` price formatting fallback, safe guards for missing `title`/`category`/`route.params`, and `fallbackTimer` cleanup on unmount.

## Libraries Used

- `expo` (`~57.0.17`) — React Native toolchain and runtime
- `react` (`19.2.3`) & `react-native` (`0.86.3`)
- `@react-navigation/native`, `@react-navigation/native-stack` — Stack navigation
- `react-native-safe-area-context`, `react-native-screens` — Safe area and native stack support
- `@react-native-async-storage/async-storage` — Local favorites persistence
- `typescript` (`~6.0.3`) — Strict type safety
- `jest`, `jest-expo`, `@testing-library/react-native` — Unit and component testing

*(Note: `@react-navigation/bottom-tabs` remains in `package.json` from the starter template, though the home tabs are implemented with a custom horizontal `Animated.ScrollView` pager for continuous swipe-to-sync.)*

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
  ProductsContext.test.tsx
  ProductCard.test.tsx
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

- **Expo Go shared-element transition:** Image transitions use `measureInWindow()` + `Animated` so the app runs cleanly in Expo Go without native rebuilds, rather than `react-native-reanimated` native shared element transitions.
- **iOS edge swipe-back:** Using the header `‹ Back` button (or Android hardware back) runs the reverse image animation; native iOS edge swipe-back is not intercepted to avoid conflicts with `native-stack`.
- **No offline product catalog cache:** Only Favorites are persisted to AsyncStorage; the main product list requires network access on first launch.
- **No pagination:** Fake Store API returns the full catalog in a single response (~20 items).
- **Basic search:** Search performs client-side case-insensitive substring matching on title and category.
- **Portrait orientation:** Locked to portrait in `app.json` matching the starter configuration.
