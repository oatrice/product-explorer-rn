import React, { useMemo, useRef } from 'react';
import { Animated, PanResponder, StyleSheet } from 'react-native';

interface TabSwipeContainerProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

const SWIPE_DISTANCE_THRESHOLD = 70;
const HORIZONTAL_DOMINANCE_RATIO = 1.8;
const EDGE_RESISTANCE = 0.2;
const MAX_PREVIEW_OFFSET = 140;

export function TabSwipeContainer({
  children,
  onSwipeLeft,
  onSwipeRight,
}: TabSwipeContainerProps) {
  const translateX = useRef(new Animated.Value(0)).current;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) => {
          const absDx = Math.abs(gestureState.dx);
          const absDy = Math.abs(gestureState.dy);
          return absDx > 20 && absDx > absDy * HORIZONTAL_DOMINANCE_RATIO;
        },
        onPanResponderMove: (_, gestureState) => {
          const { dx } = gestureState;
          const canMove = (dx < 0 && !!onSwipeLeft) || (dx > 0 && !!onSwipeRight);
          const nextValue = canMove
            ? Math.max(-MAX_PREVIEW_OFFSET, Math.min(MAX_PREVIEW_OFFSET, dx))
            : Math.max(-40, Math.min(40, dx * EDGE_RESISTANCE));
          translateX.setValue(nextValue);
        },
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dx <= -SWIPE_DISTANCE_THRESHOLD && onSwipeLeft) {
            Animated.timing(translateX, {
              toValue: -MAX_PREVIEW_OFFSET,
              duration: 140,
              useNativeDriver: true,
            }).start(() => {
              onSwipeLeft();
              translateX.setValue(0);
            });
          } else if (
            gestureState.dx >= SWIPE_DISTANCE_THRESHOLD &&
            onSwipeRight
          ) {
            Animated.timing(translateX, {
              toValue: MAX_PREVIEW_OFFSET,
              duration: 140,
              useNativeDriver: true,
            }).start(() => {
              onSwipeRight();
              translateX.setValue(0);
            });
          } else {
            Animated.spring(translateX, {
              toValue: 0,
              friction: 6,
              tension: 120,
              useNativeDriver: true,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateX, {
            toValue: 0,
            friction: 6,
            tension: 120,
            useNativeDriver: true,
          }).start();
        },
      }),
    [onSwipeLeft, onSwipeRight, translateX]
  );

  return (
    <Animated.View
      style={[styles.container, { transform: [{ translateX }] }]}
      {...panResponder.panHandlers}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
