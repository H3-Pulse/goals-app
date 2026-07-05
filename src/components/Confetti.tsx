import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useSharedValue,
  withDelay,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { extendedPalette, categoryPalette } from '@/theme';

const { width, height } = Dimensions.get('window');
const COLORS = [...Object.values(categoryPalette), ...extendedPalette.slice(0, 4)];
const PIECES = 24;

// Konfeti i lehtë me Reanimated — mund të zëvendësohet me lottie-react-native
// nëse shtohet asset .json real (shih README teknik).
function Piece({ index, originX, originY }: { index: number; originX: number; originY: number }) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    const angle = (index / PIECES) * Math.PI * 2;
    const distance = 90 + Math.random() * 140;
    const targetX = Math.cos(angle) * distance;
    const targetY = Math.sin(angle) * distance - 60;
    const delay = Math.random() * 80;

    translateX.value = withDelay(delay, withTiming(targetX, { duration: 650, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(delay, withTiming(targetY + 220, { duration: 900, easing: Easing.in(Easing.cubic) }));
    rotate.value = withDelay(delay, withTiming(360 * (Math.random() > 0.5 ? 1 : -1), { duration: 900 }));
    opacity.value = withDelay(delay + 500, withTiming(0, { duration: 350 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  const color = COLORS[index % COLORS.length];
  const isCircle = index % 2 === 0;

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: originX,
          top: originY,
          backgroundColor: color,
          borderRadius: isCircle ? 5 : 2,
        },
        style,
      ]}
    />
  );
}

export function ConfettiBurst({ originX = width / 2, originY = height / 2 }: { originX?: number; originY?: number }) {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {Array.from({ length: PIECES }).map((_, i) => (
        <Piece key={i} index={i} originX={originX} originY={originY} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    width: 8,
    height: 8,
  },
});
