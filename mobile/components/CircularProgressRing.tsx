import React from 'react';
import { StyleSheet, View } from 'react-native';

interface CircularProgressRingProps {
  progress: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  progressColor?: string;
}

export function CircularProgressRing({
  progress,
  size = 30,
  strokeWidth = 3.5,
  trackColor = '#93CBEB',
  progressColor = '#1E4E6E',
}: CircularProgressRingProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const half = size / 2;

  const rightRotation = -135 + Math.min(clamped, 0.5) * 360;
  const leftRotation = -135 + Math.max(0, clamped - 0.5) * 360;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Background track ring */}
      <View
        style={[
          styles.track,
          {
            width: size,
            height: size,
            borderRadius: half,
            borderWidth: strokeWidth,
            borderColor: clamped >= 1 ? progressColor : trackColor,
          },
        ]}
      />

      {/* Right half (0% -> 50%) */}
      {clamped > 0 && clamped < 1 && (
        <View style={[styles.halfClip, { width: half, height: size, left: half }]}>
          <View
            style={[
              styles.halfCircleContainer,
              {
                width: size,
                height: size,
                left: -half,
                transform: [{ rotate: `${rightRotation}deg` }],
              },
            ]}>
            <View
              style={[
                styles.halfArc,
                {
                  width: size,
                  height: size,
                  borderRadius: half,
                  borderWidth: strokeWidth,
                  borderColor: 'transparent',
                  borderTopColor: progressColor,
                  borderRightColor: progressColor,
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* Left half (50% -> 100%) */}
      {clamped > 0.5 && clamped < 1 && (
        <View style={[styles.halfClip, { width: half, height: size, left: 0 }]}>
          <View
            style={[
              styles.halfCircleContainer,
              {
                width: size,
                height: size,
                left: 0,
                transform: [{ rotate: `${leftRotation}deg` }],
              },
            ]}>
            <View
              style={[
                styles.halfArc,
                {
                  width: size,
                  height: size,
                  borderRadius: half,
                  borderWidth: strokeWidth,
                  borderColor: 'transparent',
                  borderBottomColor: progressColor,
                  borderLeftColor: progressColor,
                },
              ]}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    position: 'absolute',
  },
  halfClip: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
  },
  halfCircleContainer: {
    position: 'absolute',
    top: 0,
  },
  halfArc: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
