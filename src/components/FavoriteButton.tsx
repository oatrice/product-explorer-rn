import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

interface FavoriteButtonProps {
  isFavorite: boolean;
  onPress: () => void;
  variant?: 'icon' | 'full';
  testID?: string;
  productTitle?: string;
}

export function FavoriteButton({
  isFavorite,
  onPress,
  variant = 'icon',
  testID,
  productTitle,
}: FavoriteButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: isFavorite ? 1.25 : 0.9,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFavorite, scaleAnim]);

  const label = isFavorite ? 'Remove from Favorites' : 'Add to Favorites';
  const accessibilityLabel = productTitle ? `${label}: ${productTitle}` : label;

  if (variant === 'full') {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: isFavorite }}
        style={({ pressed }) => [
          styles.fullButton,
          isFavorite ? styles.fullButtonActive : styles.fullButtonInactive,
          pressed && styles.pressed,
        ]}
      >
        <Animated.Text
          style={[
            styles.fullIcon,
            isFavorite ? styles.fullLabelActive : styles.fullLabelInactive,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          {isFavorite ? '♥' : '♡'}
        </Animated.Text>
        <Text
          style={[
            styles.fullLabel,
            isFavorite ? styles.fullLabelActive : styles.fullLabelInactive,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isFavorite }}
      style={({ pressed }) => [
        styles.iconButton,
        pressed && styles.pressed,
      ]}
    >
      <Animated.Text
        style={[
          styles.iconText,
          isFavorite ? styles.iconActive : styles.iconInactive,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        {isFavorite ? '♥' : '♡'}
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
  iconText: {
    fontSize: 22,
    lineHeight: 24,
  },
  iconActive: {
    color: '#DC2626',
  },
  iconInactive: {
    color: '#6B7280',
  },
  fullButton: {
    minHeight: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    borderWidth: 1,
  },
  fullButtonActive: {
    backgroundColor: '#FEF2F2',
    borderColor: '#DC2626',
  },
  fullButtonInactive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  fullIcon: {
    fontSize: 20,
  },
  fullLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  fullLabelActive: {
    color: '#DC2626',
  },
  fullLabelInactive: {
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.75,
  },
});
