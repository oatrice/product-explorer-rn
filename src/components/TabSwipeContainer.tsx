import React, { useMemo } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';

interface TabSwipeContainerProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

const SWIPE_DISTANCE_THRESHOLD = 70;
const HORIZONTAL_DOMINANCE_RATIO = 1.8;

export function TabSwipeContainer({
  children,
  onSwipeLeft,
  onSwipeRight,
}: TabSwipeContainerProps) {
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) => {
          const absDx = Math.abs(gestureState.dx);
          const absDy = Math.abs(gestureState.dy);
          return absDx > 24 && absDx > absDy * HORIZONTAL_DOMINANCE_RATIO;
        },
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dx <= -SWIPE_DISTANCE_THRESHOLD && onSwipeLeft) {
            onSwipeLeft();
          } else if (
            gestureState.dx >= SWIPE_DISTANCE_THRESHOLD &&
            onSwipeRight
          ) {
            onSwipeRight();
          }
        },
      }),
    [onSwipeLeft, onSwipeRight]
  );

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
