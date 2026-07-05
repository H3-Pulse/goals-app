import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { buildAgendaForDate } from '@/utils/agenda';
import { colors, contrastText, overlayOn, radius, spacing, typography } from '@/theme';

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
        (() => {
          const cardColor = category?.color ?? colors.accent;
          const textColor = contrastText(cardColor);
          const metaColor = textColor === colors.textPrimary ? 'rgba(21,22,27,0.7)' : 'rgba(255,255,255,0.9)';
          const notesBg = overlayOn(cardColor, 'soft');
          return (
            <View style={[styles.card, { backgroundColor: cardColor }]}>
              <Text style={[styles.title, { color: textColor }]}>{item.title}</Text>
              {!!item.time && <Text style={[styles.meta, { color: metaColor }]}>🕐 {item.time}</Text>}
              <Text style={[styles.meta, { color: metaColor }]}>📅 {item.date}</Text>
              <Text style={[styles.meta, { color: metaColor }]}>🏷️ {category?.name}</Text>
              {!!item.notes && (
                <Text style={[styles.notes, { color: textColor, backgroundColor: notesBg }]}>{item.notes}</Text>
              )}
              <Text style={[styles.status, { color: textColor }]}>Status: {statusLabel(item.status)}</Text>
            </View>
          );
        })()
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
  title: { ...typography.h2, marginBottom: spacing.sm },
  meta: { ...typography.body, marginBottom: 4 },
  notes: { ...typography.body, marginTop: spacing.md, padding: spacing.sm, borderRadius: radius.sm },
  status: { ...typography.smallBold, marginTop: spacing.lg },
});
