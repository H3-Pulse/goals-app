import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { buildAgendaForDate } from '@/utils/agenda';
import { colors, radius, spacing, typography } from '@/theme';

// Ekrani i detajeve të një item-i (hapet nga butoni ↗ te kartat, ose nga timeline).
export function TaskDetailsScreen({ route, navigation }: any) {
  const { itemId, date } = route.params ?? {};
  const { state } = useApp();

  const item = useMemo(() => {
    const d = date ?? itemId?.split('-').slice(-1)[0];
    // kërkojmë nëpër disa data të mundshme; më e thjeshtë: rindërto agjendën për datën e dhënë nëse ekziston
    if (date) {
      return buildAgendaForDate(state, date).find((i) => i.id === itemId);
    }
    // fallback: kërko në të gjitha datat e njohura (projektet + single tasks)
    for (const p of state.projects) {
      for (const t of p.tasks) {
        if (`proj-${t.id}` === itemId) {
          return buildAgendaForDate(state, t.date).find((i) => i.id === itemId);
        }
      }
    }
    for (const t of state.singleTasks) {
      if (`single-${t.id}` === itemId) {
        return buildAgendaForDate(state, t.date).find((i) => i.id === itemId);
      }
    }
    return undefined;
  }, [state, itemId, date]);

  const category = state.categories.find((c) => c.id === item?.categoryId);

  return (
    <View style={[styles.container, { paddingTop: insetsTop() }]}>
      <Pressable onPress={() => navigation.goBack()} style={styles.backRow}>
        <Text style={styles.backBtn}>‹ Mbrapa</Text>
      </Pressable>

      {!item ? (
        <Text style={styles.body}>Item-i s'u gjet (mund të jetë fshirë).</Text>
      ) : (
        <View style={[styles.card, { backgroundColor: category?.color ?? colors.accent }]}>
          <Text style={styles.title}>{item.title}</Text>
          {!!item.time && <Text style={styles.meta}>🕐 {item.time}</Text>}
          <Text style={styles.meta}>📅 {item.date}</Text>
          <Text style={styles.meta}>🏷️ {category?.name}</Text>
          {!!item.notes && <Text style={styles.notes}>{item.notes}</Text>}
          <Text style={styles.status}>Status: {statusLabel(item.status)}</Text>
        </View>
      )}
    </View>
  );
}

function statusLabel(s: string) {
  if (s === 'done') return 'E kryer ✅';
  if (s === 'missed') return 'E pakryer ❌';
  return 'Në pritje ⏳';
}

function insetsTop() {
  // hook s'mund të thirret kushtëzuar; përdorim thjesht spacing fiks këtu për thjeshtësi layout-i
  return spacing.xl;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  backRow: { marginBottom: spacing.lg },
  backBtn: { ...typography.body, color: colors.accent },
  body: { ...typography.body, color: colors.textSecondary },
  card: { borderRadius: radius.lg, padding: spacing.lg },
  title: { ...typography.h2, color: '#fff', marginBottom: spacing.sm },
  meta: { ...typography.body, color: 'rgba(255,255,255,0.9)', marginBottom: 4 },
  notes: { ...typography.body, color: '#fff', marginTop: spacing.md, backgroundColor: 'rgba(255,255,255,0.15)', padding: spacing.sm, borderRadius: radius.sm },
  status: { ...typography.smallBold, color: '#fff', marginTop: spacing.lg },
});
