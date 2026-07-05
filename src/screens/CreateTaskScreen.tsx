import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { CategoryChip } from '@/components/CategoryChip';
import { colors, radius, spacing, typography } from '@/theme';
import { todayISO } from '@/utils/date';

// Menu 2 — Krijo Task: Titull → Kategori → Datë → Orë (opsionale) → Shënime → Projekt prind (opsional)
export function CreateTaskScreen({ navigation }: any) {
  const { state, addSingleTask, addProjectTask, addCategory } = useApp();
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(state.categories[0]?.id);
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [projectId, setProjectId] = useState<string | undefined>(undefined);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  function handleSave() {
    if (!title.trim() || !categoryId) return;
    if (projectId) {
      addProjectTask(projectId, { title: title.trim(), date, time: time || undefined, notes: notes || undefined });
    } else {
      addSingleTask({ title: title.trim(), categoryId, date, time: time || undefined, notes: notes || undefined });
    }
    navigation.goBack();
  }

  function handleAddCategory() {
    if (!newCategoryName.trim()) return;
    const created = addCategory(newCategoryName.trim());
    setCategoryId(created.id);
    setNewCategoryName('');
    setAddingCategory(false);
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>‹ Mbrapa</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Krijo Task</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <Text style={styles.label}>Titulli</Text>
        <TextInput
          style={styles.input}
          placeholder="p.sh. Blej dhuratë"
          placeholderTextColor={colors.textSecondary}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Kategoria</Text>
        <View style={styles.chipsRow}>
          {state.categories.map((c) => (
            <CategoryChip
              key={c.id}
              label={c.name}
              color={c.color}
              selected={categoryId === c.id}
              onPress={() => setCategoryId(c.id)}
            />
          ))}
          <Pressable style={styles.addCategoryChip} onPress={() => setAddingCategory((v) => !v)}>
            <Text style={styles.addCategoryText}>+ Re</Text>
          </Pressable>
        </View>
        {addingCategory && (
          <View style={styles.newCategoryRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="Emri i kategorisë"
              placeholderTextColor={colors.textSecondary}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
            />
            <Pressable style={styles.smallSaveBtn} onPress={handleAddCategory}>
              <Text style={styles.smallSaveText}>Shto</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.label}>Data (yyyy-mm-dd)</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="2026-07-05" placeholderTextColor={colors.textSecondary} />

        <Text style={styles.label}>Ora (opsionale, HH:mm)</Text>
        <TextInput style={styles.input} value={time} onChangeText={setTime} placeholder="14:30" placeholderTextColor={colors.textSecondary} />

        <Text style={styles.label}>Shënime</Text>
        <TextInput
          style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Detaje shtesë..."
          placeholderTextColor={colors.textSecondary}
        />

        <Text style={styles.label}>Projekt prind (opsionale)</Text>
        <View style={styles.chipsRow}>
          <CategoryChip label="Asnjë" color={colors.textSecondary} selected={!projectId} onPress={() => setProjectId(undefined)} />
          {state.projects.map((p) => (
            <CategoryChip
              key={p.id}
              label={`${p.icon} ${p.name}`}
              color={state.categories.find((c) => c.id === p.categoryId)?.color ?? colors.accent}
              selected={projectId === p.id}
              onPress={() => setProjectId(p.id)}
            />
          ))}
        </View>

        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Ruaj</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  backBtn: { ...typography.body, color: colors.accent },
  headerTitle: { ...typography.h3, color: colors.textPrimary },
  label: { ...typography.smallBold, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  addCategoryChip: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
    borderStyle: 'dashed',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  addCategoryText: { ...typography.smallBold, color: colors.textSecondary },
  newCategoryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  smallSaveBtn: { marginLeft: spacing.sm, backgroundColor: colors.accent, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.sm },
  smallSaveText: { color: '#fff', ...typography.smallBold },
  saveBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  saveBtnText: { color: '#fff', ...typography.bodyBold },
});
