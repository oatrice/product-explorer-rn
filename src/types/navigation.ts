export interface ImageRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RootStackParamList = {
  Home: undefined;
  ProductDetail: { productId: number; sourceRect?: ImageRect };
};
