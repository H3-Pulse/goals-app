import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { contrastText, radius, spacing, typography } from '@/theme';

export function CategoryChip({
  label,
  color,
  selected,
  onPress,
}: {
  label: string;
  color: string;
  selected: boolean;
  onPress?: () => void;
}) {
  const selectedTextColor = contrastText(color);
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: color, backgroundColor: selected ? color : 'transparent' },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: selected ? selectedTextColor : color }]} />
      <Text style={[styles.label, { color: selected ? selectedTextColor : color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  label: {
    ...typography.smallBold,
  },
});
