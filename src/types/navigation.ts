export interface ImageRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type HomeTabParamList = {
  Products: undefined;
  Favorites: undefined;
};

export type RootStackParamList = {
  Home: undefined;
  ProductDetail: { productId: number; sourceRect?: ImageRect };
};
