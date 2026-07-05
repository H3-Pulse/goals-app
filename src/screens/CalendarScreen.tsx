import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { MONTH_LABELS, WEEKDAY_LABELS_SHORT } from '@/data/defaults';
import { daysInMonth, todayISO, toLocalWeekday } from '@/utils/date';
import { buildAgendaForDate, datesWithItemsInMonth } from '@/utils/agenda';
import { colors, contrastText, radius, spacing, typography } from '@/theme';
import { AgendaItem } from '@/types';

const today = todayISO();

export function CalendarScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [mode, setMode] = useState<'month' | 'day'>('month');

  const zoomScale = useSharedValue(1);
  const dayOpacity = useSharedValue(0);
  const monthOpacity = useSharedValue(1);

  const markedDates = useMemo(() => datesWithItemsInMonth(state, year, month), [state, year, month]);

  const firstWeekday = toLocalWeekday(new Date(year, month, 1));
  const totalDays = daysInMonth(year, month);
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  function isoFor(day: number) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function goToMonth(delta: number) {
    let m = month + delta;
    let y = year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setMonth(m);
    setYear(y);
  }

  function handleSelectDay(day: number) {
    const iso = isoFor(day);
    setSelectedDate(iso);
    // Animacion "puff": zoom-in shkurtimisht mbi datën, pastaj kalon te timeline
    zoomScale.value = withTiming(1.25, { duration: 140, easing: Easing.out(Easing.quad) }, () => {
      zoomScale.value = withTiming(1, { duration: 140 });
    });
    monthOpacity.value = withTiming(0, { duration: 220 });
    dayOpacity.value = withTiming(1, { duration: 260 }, () => {});
    setTimeout(() => setMode('day'), 180);
  }

  function handleBack() {
    dayOpacity.value = withTiming(0, { duration: 180 });
    monthOpacity.value = withTiming(1, { duration: 240 });
    setTimeout(() => setMode('month'), 140);
  }

  const monthAnimStyle = useAnimatedStyle(() => ({ opacity: monthOpacity.value }));
  const dayAnimStyle = useAnimatedStyle(() => ({ opacity: dayOpacity.value }));
  const zoomStyle = useAnimatedStyle(() => ({ transform: [{ scale: zoomScale.value }] }));

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      {mode === 'month' ? (
        <Animated.View style={[{ flex: 1 }, monthAnimStyle]}>
          <View style={styles.monthHeader}>
            <Pressable onPress={() => goToMonth(-1)} hitSlop={12}>
              <Text style={styles.navArrow}>‹</Text>
            </Pressable>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.bigDay}>{now.getDate()}</Text>
              <Text style={styles.monthLabel}>{MONTH_LABELS[month]} {year}</Text>
            </View>
            <Pressable onPress={() => goToMonth(1)} hitSlop={12}>
              <Text style={styles.navArrow}>›</Text>
            </Pressable>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAY_LABELS_SHORT.map((w) => (
              <Text key={w} style={styles.weekdayLabel}>{w}</Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, idx) => {
              if (day === null) return <View key={idx} style={styles.cell} />;
              const iso = isoFor(day);
              const isToday = iso === today;
              const hasItems = markedDates.has(iso);
              return (
                <Pressable key={idx} style={styles.cell} onPress={() => handleSelectDay(day)}>
                  <Animated.View style={isToday ? zoomStyle : undefined}>
                    <View style={[styles.dayCircle, isToday && styles.dayCircleActive]}>
                      <Text style={[styles.dayNumber, isToday && styles.dayNumberActive]}>{day}</Text>
                    </View>
                  </Animated.View>
                  {hasItems && <View style={[styles.dot, isToday && styles.dotOnActive]} />}
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      ) : (
        <Animated.View style={[{ flex: 1 }, dayAnimStyle]}>
          <DayTimeline dateISO={selectedDate!} onBack={handleBack} navigation={navigation} />
        </Animated.View>
      )}
    </View>
  );
}

function DayTimeline({ dateISO, onBack, navigation }: { dateISO: string; onBack: () => void; navigation: any }) {
  const { state } = useApp();
  const items = useMemo(() => buildAgendaForDate(state, dateISO), [state, dateISO]);

  // Item-i "aktual/më i afërt" — i pari pending; nëse s'ka pending, i pari i listës.
  const nearestId = items.find((i) => i.status === 'pending')?.id ?? items[0]?.id;

  function categoryColor(categoryId: string) {
    return state.categories.find((c) => c.id === categoryId)?.color ?? colors.accent;
  }

  return (
    <View style={{ flex: 1 }}>
      <Pressable onPress={onBack} style={styles.backRow} hitSlop={10}>
        <Text style={styles.backBtn}>‹ Mbrapa</Text>
      </Pressable>
      <Text style={styles.dayTitle}>{dateISO}</Text>

      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {items.length === 0 && (
          <Text style={styles.emptyDay}>Asgjë e planifikuar këtë ditë.</Text>
        )}
        {items.map((item, idx) => (
          <TimelineRow
            key={item.id}
            item={item}
            isLast={idx === items.length - 1}
            highlighted={item.id === nearestId}
            color={categoryColor(item.categoryId)}
            onPress={() => navigation.navigate('TaskDetails', { itemId: item.id, date: dateISO })}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function TimelineRow({
  item,
  isLast,
  highlighted,
  color,
  onPress,
}: {
  item: AgendaItem;
  isLast: boolean;
  highlighted: boolean;
  color: string;
  onPress: () => void;
}) {
  const textColor = highlighted ? contrastText(color) : colors.textPrimary;
  const descColor = highlighted
    ? (textColor === colors.textPrimary ? 'rgba(21,22,27,0.65)' : 'rgba(255,255,255,0.85)')
    : colors.textSecondary;

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <View style={[styles.timelineDot, highlighted ? { backgroundColor: color, borderColor: color } : styles.timelineDotEmpty]} />
        {!isLast && <View style={styles.timelineLine} />}
      </View>
      <Pressable
        style={[
          styles.timelineCard,
          highlighted ? { backgroundColor: color } : styles.timelineCardLight,
        ]}
        onPress={onPress}
      >
        <View style={styles.timelineCardTop}>
          <Text style={[styles.timelineCardTitle, { color: textColor }]} numberOfLines={1}>
            {item.title}
          </Text>
          {!!item.time && (
            <Text style={[styles.timelineCardTime, { color: textColor }]}>{item.time}</Text>
          )}
        </View>
        {!!item.notes && (
          <Text style={[styles.timelineCardDesc, { color: descColor }]} numberOfLines={1}>
            {item.notes}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  navArrow: { fontSize: 28, color: colors.textSecondary, paddingHorizontal: spacing.sm },
  bigDay: { fontSize: 44, fontWeight: '700', color: colors.textPrimary, lineHeight: 48 },
  monthLabel: { ...typography.body, color: colors.textSecondary },
  weekdayRow: { flexDirection: 'row', marginBottom: spacing.sm },
  weekdayLabel: { flex: 1, textAlign: 'center', ...typography.smallBold, color: colors.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', marginBottom: spacing.md },
  dayCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dayCircleActive: { backgroundColor: colors.textPrimary },
  dayNumber: { ...typography.body, color: colors.textPrimary },
  dayNumberActive: { color: '#fff', fontWeight: '700' },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: colors.accent, marginTop: 4 },
  dotOnActive: { backgroundColor: colors.accent },
  backRow: { marginBottom: spacing.sm },
  backBtn: { ...typography.body, color: colors.accent },
  dayTitle: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.lg },
  emptyDay: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xxl },
  timelineRow: { flexDirection: 'row' },
  timelineLeft: { width: 24, alignItems: 'center' },
  timelineDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, marginTop: 6 },
  timelineDotEmpty: { backgroundColor: 'transparent', borderColor: colors.border },
  timelineLine: { width: 2, flex: 1, backgroundColor: colors.border, marginTop: 2, marginBottom: -6 },
  timelineCard: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    marginLeft: spacing.sm,
  },
  timelineCardLight: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  timelineCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timelineCardTitle: { ...typography.bodyBold, color: colors.textPrimary, flex: 1, marginRight: spacing.sm },
  timelineCardTime: { ...typography.smallBold, color: colors.textSecondary },
  timelineCardDesc: { ...typography.small, color: colors.textSecondary, marginTop: 4 },
});
