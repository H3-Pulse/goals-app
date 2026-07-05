import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { buildAgendaForDate } from '@/utils/agenda';
import { addDays, todayISO } from '@/utils/date';
import { ProgressRing } from '@/components/ProgressRing';
import { categoryPalette, colors, radius, spacing, typography } from '@/theme';

// Menu 5 — Dashboard: % javore sipas kategorie, streaks aktive, kategoria e lënë pas dore, progres projektesh.
export function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const today = todayISO();

  const { thisWeekByCategory, lastWeekByCategory } = useMemo(() => {
    const thisWeek: Record<string, { done: number; total: number }> = {};
    const lastWeek: Record<string, { done: number; total: number }> = {};

    for (let i = 0; i < 7; i++) {
      const d = addDays(today, -i);
      for (const item of buildAgendaForDate(state, d)) {
        const bucket = thisWeek[item.categoryId] ?? { done: 0, total: 0 };
        bucket.total += 1;
        if (item.status === 'done') bucket.done += 1;
        thisWeek[item.categoryId] = bucket;
      }
    }
    for (let i = 7; i < 14; i++) {
      const d = addDays(today, -i);
      for (const item of buildAgendaForDate(state, d)) {
        const bucket = lastWeek[item.categoryId] ?? { done: 0, total: 0 };
        bucket.total += 1;
        if (item.status === 'done') bucket.done += 1;
        lastWeek[item.categoryId] = bucket;
      }
    }
    return { thisWeekByCategory: thisWeek, lastWeekByCategory: lastWeek };
  }, [state, today]);

  const neglectedCategory = useMemo(() => {
    let worst: { categoryId: string; ratio: number } | null = null;
    for (const cat of state.categories) {
      const cur = thisWeekByCategory[cat.id];
      if (!cur || cur.total === 0) continue;
      const ratio = cur.done / cur.total;
      if (!worst || ratio < worst.ratio) worst = { categoryId: cat.id, ratio };
    }
    return worst;
  }, [thisWeekByCategory, state.categories]);

  const bestCategory = useMemo(() => {
    let best: { categoryId: string; ratio: number } | null = null;
    for (const cat of state.categories) {
      const cur = thisWeekByCategory[cat.id];
      if (!cur || cur.total === 0) continue;
      const ratio = cur.done / cur.total;
      if (!best || ratio > best.ratio) best = { categoryId: cat.id, ratio };
    }
    return best;
  }, [thisWeekByCategory, state.categories]);

  const maxTotal = Math.max(1, ...Object.values(thisWeekByCategory).map((v) => v.total));

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + spacing.md }]} contentContainerStyle={{ paddingBottom: 80 }}>
      <Text style={styles.header}>Dashboard</Text>

      <View style={styles.chartHeaderRow}>
        <Text style={styles.sectionTitle}>% javore sipas kategorie</Text>
        {bestCategory && (
          <View style={styles.highestBadge}>
            <Text style={styles.highestBadgeLabel}>highest</Text>
            <Text style={styles.highestBadgeValue}>{Math.round(bestCategory.ratio * 100)}%</Text>
          </View>
        )}
      </View>
      <View style={styles.chartBox}>
        {state.categories.map((cat) => {
          const cur = thisWeekByCategory[cat.id];
          const pct = cur && cur.total ? cur.done / cur.total : 0;
          return (
            <View key={cat.id} style={styles.barRow}>
              <Text style={styles.barLabel} numberOfLines={1}>{cat.name}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${Math.max(pct * 100, pct > 0 ? 6 : 0)}%`, backgroundColor: cat.color }]} />
              </View>
              <Text style={styles.barPct}>{Math.round(pct * 100)}%</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Streaks aktive</Text>
      <View style={styles.streakRow}>
        {state.routine.recurring.length === 0 && (
          <Text style={styles.emptyText}>Ende s'ke rutina recurring.</Text>
        )}
        {state.routine.recurring.map((r) => (
          <View key={r.id} style={styles.streakChip}>
            <Text style={styles.streakChipText}>{r.title} 🔥{r.streak}</Text>
          </View>
        ))}
      </View>

      {neglectedCategory && (
        <View style={styles.neglectedBox}>
          <Text style={styles.neglectedTitle}>Kategoria e lënë pas dore</Text>
          <Text style={styles.neglectedBody}>
            {state.categories.find((c) => c.id === neglectedCategory.categoryId)?.name} —{' '}
            {Math.round(neglectedCategory.ratio * 100)}% e kryer këtë javë
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Progres projektesh</Text>
      <View style={styles.projectsGrid}>
        {state.projects.length === 0 && <Text style={styles.emptyText}>Ende s'ke projekte.</Text>}
        {state.projects.map((p) => {
          const total = p.tasks.length;
          const done = p.tasks.filter((t) => t.done).length;
          const progress = total ? done / total : 0;
          const color = state.categories.find((c) => c.id === p.categoryId)?.color ?? colors.accent;
          return (
            <View key={p.id} style={styles.projectItem}>
              <ProgressRing progress={progress} color={color} />
              <Text style={styles.projectItemName} numberOfLines={1}>{p.icon} {p.name}</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  header: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, color: colors.textPrimary },
  chartHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: spacing.sm },
  highestBadge: { flexDirection: 'row', alignItems: 'baseline', backgroundColor: categoryPalette.Gym, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 6 },
  highestBadgeLabel: { ...typography.eyebrow, color: colors.textPrimary, textTransform: 'uppercase', marginRight: 6 },
  highestBadgeValue: { ...typography.bodyBold, color: colors.textPrimary },
  chartBox: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  barLabel: { width: 90, ...typography.smallBold, color: colors.textPrimary },
  barTrack: { flex: 1, height: 14, backgroundColor: colors.backgroundAlt, borderRadius: radius.pill, overflow: 'hidden', marginHorizontal: spacing.sm },
  barFill: { height: 14, borderRadius: radius.pill },
  barPct: { width: 40, textAlign: 'right', ...typography.smallBold, color: colors.textPrimary },
  streakRow: { flexDirection: 'row', flexWrap: 'wrap' },
  streakChip: { backgroundColor: colors.ink, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginRight: spacing.sm, marginBottom: spacing.sm },
  streakChipText: { ...typography.smallBold, color: colors.textOnDark },
  neglectedBox: { backgroundColor: categoryPalette.Biznes, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.md },
  neglectedTitle: { ...typography.eyebrow, color: colors.textPrimary, textTransform: 'uppercase', opacity: 0.7 },
  neglectedBody: { ...typography.h3, color: colors.textPrimary, marginTop: spacing.xs },
  projectsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  projectItem: { width: '33%', alignItems: 'center', marginBottom: spacing.lg },
  projectItemName: { ...typography.small, color: colors.textPrimary, marginTop: spacing.xs, textAlign: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
