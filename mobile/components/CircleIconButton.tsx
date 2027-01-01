import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

interface CircleIconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
  iconColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  style?: StyleProp<ViewStyle>;
}

/** Circular 38px icon button wrapped in a View so NativeWind preserves outer styling. */
export function CircleIconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = 38,
  iconSize = 18,
  iconColor = '#1E293B',
  backgroundColor = '#FFFFFF',
  borderColor = '#E2E8F0',
  style,
}: CircleIconButtonProps) {
  return (
    <View
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          borderColor,
        },
        style,
      ]}>
      <Pressable
        onPress={onPress}
        style={styles.inner}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}>
        <Ionicons name={icon} size={iconSize} color={iconColor} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  inner: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
