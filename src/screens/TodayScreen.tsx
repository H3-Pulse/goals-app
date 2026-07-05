import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { buildAgendaForDate } from '@/utils/agenda';
import { todayISO } from '@/utils/date';
import { motivationalForDate } from '@/data/defaults';
import { TaskCard } from '@/components/TaskCard';
import { ConfettiBurst } from '@/components/Confetti';
import { colors, radius, spacing, typography } from '@/theme';
import { AgendaItem } from '@/types';

export function TodayScreen({ navigation }: any) {
  const { state, markItemDone, markItemMissed, deleteItemPermanently } = useApp();
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const [confettiKey, setConfettiKey] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);

  const allItems = useMemo(() => buildAgendaForDate(state, today), [state, today]);
  const pendingItems = allItems.filter((i) => i.status === 'pending');
  const doneCount = allItems.filter((i) => i.status === 'done').length;
  const totalCount = allItems.length;
  const progress = totalCount ? doneCount / totalCount : 0;
  const quote = motivationalForDate(today);

  function categoryColor(categoryId: string) {
    return state.categories.find((c) => c.id === categoryId)?.color ?? colors.accent;
  }

  function handleComplete(item: AgendaItem) {
    markItemDone(item.source, item.sourceRefId ?? item.id.split('-')[1], item.date, taskIdFor(item));
    setConfettiKey(Date.now());
    if (pendingItems.length === 1) {
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 2200);
    }
  }

  function taskIdFor(item: AgendaItem): string | undefined {
    if (item.source === 'project') return item.id.replace('proj-', '');
    return undefined;
  }

  function handleMissed(item: AgendaItem) {
    markItemMissed(item.source, item.sourceRefId ?? '', item.date, taskIdFor(item));
  }

  function handleDelete(item: AgendaItem) {
    deleteItemPermanently(item.source, item.sourceRefId ?? '', item.date, taskIdFor(item));
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.quoteTitle}>{quote.title}</Text>
        <Text style={styles.quoteBody}>{quote.body}</Text>

        {totalCount > 0 && (
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.progressLabel}>{doneCount}/{totalCount}</Text>
          </View>
        )}

        <View style={{ marginTop: spacing.lg }}>
          {pendingItems.length === 0 && (
            <Animated.View entering={FadeIn} style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>{totalCount === 0 ? '🌤️' : '🎉'}</Text>
              <Text style={styles.emptyText}>
                {totalCount === 0 ? 'Asgjë e planifikuar sot.' : 'I ke kryer të gjitha për sot!'}
              </Text>
            </Animated.View>
          )}
          {pendingItems.map((item) => (
            <TaskCard
              key={item.id}
              item={item}
              categoryColor={categoryColor(item.categoryId)}
              onComplete={() => handleComplete(item)}
              onMissed={() => handleMissed(item)}
              onDeleteForever={() => handleDelete(item)}
              onOpenDetails={() => navigation.navigate('TaskDetails', { itemId: item.id })}
            />
          ))}
        </View>
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => navigation.navigate('CreateTask')}>
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>

      {confettiKey !== null && (
        <View key={confettiKey} style={StyleSheet.absoluteFillObject} pointerEvents="none">
          <ConfettiBurst originX={200} originY={300} />
        </View>
      )}

      {celebrate && (
        <View style={styles.celebrateOverlay} pointerEvents="none">
          <ConfettiBurst />
          <Text style={styles.celebrateText}>Ditë e kompletuar! 🎊</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  quoteTitle: { ...typography.h2, color: colors.textPrimary },
  quoteBody: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg },
  progressTrack: { flex: 1, height: 12, backgroundColor: colors.backgroundAlt, borderRadius: radius.pill, overflow: 'hidden' },
  progressFill: { height: 12, backgroundColor: colors.accent, borderRadius: radius.pill },
  progressLabel: { ...typography.smallBold, color: colors.textSecondary, marginLeft: spacing.sm },
  emptyState: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 40, marginBottom: spacing.sm },
  emptyText: { ...typography.body, color: colors.textSecondary },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabIcon: { color: '#fff', fontSize: 30, fontWeight: '300', marginTop: -2 },
  celebrateOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrateText: {
    ...typography.h2,
    color: colors.textPrimary,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
});
