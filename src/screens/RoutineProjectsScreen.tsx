import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { WEEKDAY_LABELS_FULL, WEEKDAY_LABELS_SHORT } from '@/data/defaults';
import { colors, radius, spacing, typography } from '@/theme';
import { CategoryChip } from '@/components/CategoryChip';
import { ProgressRing } from '@/components/ProgressRing';
import { Weekday } from '@/types';

export function RoutineProjectsScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'routine' | 'projects'>('routine');

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <Text style={styles.header}>Rutina & Projektet</Text>
      <View style={styles.tabRow}>
        <Pressable style={[styles.tabBtn, tab === 'routine' && styles.tabBtnActive]} onPress={() => setTab('routine')}>
          <Text style={[styles.tabText, tab === 'routine' && styles.tabTextActive]}>Daily Routine</Text>
        </Pressable>
        <Pressable style={[styles.tabBtn, tab === 'projects' && styles.tabBtnActive]} onPress={() => setTab('projects')}>
          <Text style={[styles.tabText, tab === 'projects' && styles.tabTextActive]}>Projektet</Text>
        </Pressable>
      </View>
      {tab === 'routine' ? <RoutineTab /> : <ProjectsTab />}
    </View>
  );
}

function RoutineTab() {
  const { state, updateWorkSchedule, addRecurringRoutine, deleteRecurringRoutine } = useApp();
  const [newTitle, setNewTitle] = useState('');
  const [newDays, setNewDays] = useState<Weekday[]>([]);
  const [newTime, setNewTime] = useState('');

  function toggleDay(d: Weekday) {
    setNewDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  function handleAddRoutine() {
    if (!newTitle.trim() || newDays.length === 0) return;
    addRecurringRoutine(newTitle.trim(), 'zakon', newDays, newTime || undefined);
    setNewTitle('');
    setNewDays([]);
    setNewTime('');
  }

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
      <Text style={styles.sectionTitle}>Orari i punës</Text>
      <Text style={styles.sectionSub}>Ndryshimet ndikojnë vetëm në të ardhmen.</Text>
      {WEEKDAY_LABELS_FULL.map((label, idx) => {
        const day = idx as Weekday;
        const sched = state.routine.workSchedule[day];
        return (
          <View key={day} style={styles.workRow}>
            <Text style={styles.workDayLabel}>{label}</Text>
            <View style={styles.workRowRight}>
              {!sched.isRestDay && (
                <Text style={styles.workHours}>{sched.start} – {sched.end}</Text>
              )}
              <Text style={styles.restLabel}>Pushim</Text>
              <Switch
                value={sched.isRestDay}
                onValueChange={(v) =>
                  updateWorkSchedule(day, v ? { isRestDay: true } : { isRestDay: false, start: '09:00', end: '17:00' })
                }
              />
            </View>
          </View>
        );
      })}

      <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>Rutina recurring</Text>
      {state.routine.recurring.map((r) => (
        <View key={r.id} style={styles.routineItem}>
          <View style={{ flex: 1 }}>
            <Text style={styles.routineTitle}>{r.title}</Text>
            <Text style={styles.routineMeta}>
              {r.days.map((d) => WEEKDAY_LABELS_SHORT[d]).join(', ')} {r.time ? `· ${r.time}` : ''} · 🔥{r.streak}
            </Text>
          </View>
          <Pressable onPress={() => deleteRecurringRoutine(r.id)}>
            <Text style={styles.deleteText}>Fshi</Text>
          </Pressable>
        </View>
      ))}

      <View style={styles.newRoutineBox}>
        <TextInput
          style={styles.input}
          placeholder="Emri i rutinës (p.sh. Gym)"
          placeholderTextColor={colors.textSecondary}
          value={newTitle}
          onChangeText={setNewTitle}
        />
        <View style={styles.chipsRow}>
          {WEEKDAY_LABELS_SHORT.map((label, idx) => (
            <CategoryChip
              key={idx}
              label={label}
              color={colors.accent}
              selected={newDays.includes(idx as Weekday)}
              onPress={() => toggleDay(idx as Weekday)}
            />
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder="Ora (opsionale, HH:mm)"
          placeholderTextColor={colors.textSecondary}
          value={newTime}
          onChangeText={setNewTime}
        />
        <Pressable style={styles.addBtn} onPress={handleAddRoutine}>
          <Text style={styles.addBtnText}>Shto rutinë</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function ProjectsTab() {
  const { state, addProject, addProjectTask, toggleProjectTask, deleteProject } = useApp();
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('📁');
  const [newCategoryId, setNewCategoryId] = useState(state.categories[0]?.id);
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState('');

  function handleAddProject() {
    if (!newName.trim() || !newCategoryId) return;
    addProject(newName.trim(), newIcon || '📁', newCategoryId);
    setNewName('');
  }

  function handleAddTask(projectId: string) {
    if (!taskTitle.trim() || !taskDate.trim()) return;
    addProjectTask(projectId, { title: taskTitle.trim(), date: taskDate.trim() });
    setTaskTitle('');
    setTaskDate('');
  }

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
      {state.projects.map((p) => {
        const total = p.tasks.length;
        const done = p.tasks.filter((t) => t.done).length;
        const progress = total ? done / total : 0;
        const color = state.categories.find((c) => c.id === p.categoryId)?.color ?? colors.accent;
        const expanded = expandedProject === p.id;
        return (
          <View key={p.id} style={styles.projectCard}>
            <Pressable style={styles.projectHeader} onPress={() => setExpandedProject(expanded ? null : p.id)}>
              <ProgressRing progress={progress} size={48} color={color} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={styles.projectName}>{p.icon} {p.name}</Text>
                <Text style={styles.projectMeta}>{done}/{total} taska</Text>
              </View>
              <Pressable onPress={() => deleteProject(p.id)}>
                <Text style={styles.deleteText}>Fshi</Text>
              </Pressable>
            </Pressable>

            {expanded && (
              <View style={styles.projectBody}>
                {p.tasks.map((t) => (
                  <Pressable key={t.id} style={styles.taskRow} onPress={() => toggleProjectTask(p.id, t.id, !t.done)}>
                    <Text style={styles.taskCheck}>{t.done ? '☑' : '☐'}</Text>
                    <Text style={[styles.taskRowText, t.done && styles.taskRowDone]}>{t.title}</Text>
                    <Text style={styles.taskRowDate}>{t.date}</Text>
                  </Pressable>
                ))}
                <View style={styles.newTaskRow}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginBottom: 0, marginRight: spacing.sm }]}
                    placeholder="Task i ri"
                    placeholderTextColor={colors.textSecondary}
                    value={taskTitle}
                    onChangeText={setTaskTitle}
                  />
                  <TextInput
                    style={[styles.input, { width: 110, marginBottom: 0, marginRight: spacing.sm }]}
                    placeholder="yyyy-mm-dd"
                    placeholderTextColor={colors.textSecondary}
                    value={taskDate}
                    onChangeText={setTaskDate}
                  />
                  <Pressable style={styles.smallAddBtn} onPress={() => handleAddTask(p.id)}>
                    <Text style={styles.smallAddBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        );
      })}

      <View style={styles.newRoutineBox}>
        <Text style={styles.sectionTitle}>Projekt i ri</Text>
        <TextInput
          style={styles.input}
          placeholder="Emri (p.sh. MenuKit)"
          placeholderTextColor={colors.textSecondary}
          value={newName}
          onChangeText={setNewName}
        />
        <TextInput
          style={styles.input}
          placeholder="Ikonë (emoji)"
          placeholderTextColor={colors.textSecondary}
          value={newIcon}
          onChangeText={setNewIcon}
        />
        <View style={styles.chipsRow}>
          {state.categories.map((c) => (
            <CategoryChip key={c.id} label={c.name} color={c.color} selected={newCategoryId === c.id} onPress={() => setNewCategoryId(c.id)} />
          ))}
        </View>
        <Pressable style={styles.addBtn} onPress={handleAddProject}>
          <Text style={styles.addBtnText}>Shto projekt</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  header: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.md },
  tabRow: { flexDirection: 'row', marginBottom: spacing.lg, backgroundColor: colors.backgroundAlt, borderRadius: radius.pill, padding: 4 },
  tabBtn: { flex: 1, paddingVertical: spacing.sm, borderRadius: radius.pill, alignItems: 'center' },
  tabBtnActive: { backgroundColor: colors.textPrimary },
  tabText: { ...typography.smallBold, color: colors.textSecondary },
  tabTextActive: { color: '#fff' },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 4 },
  sectionSub: { ...typography.small, color: colors.textSecondary, marginBottom: spacing.md },
  workRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  workDayLabel: { ...typography.body, color: colors.textPrimary },
  workRowRight: { flexDirection: 'row', alignItems: 'center' },
  workHours: { ...typography.small, color: colors.textSecondary, marginRight: spacing.sm },
  restLabel: { ...typography.small, color: colors.textSecondary, marginRight: spacing.xs },
  routineItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  routineTitle: { ...typography.bodyBold, color: colors.textPrimary },
  routineMeta: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  deleteText: { ...typography.smallBold, color: colors.danger },
  newRoutineBox: { marginTop: spacing.lg, backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  addBtn: { backgroundColor: colors.textPrimary, borderRadius: radius.sm, paddingVertical: spacing.sm, alignItems: 'center', marginTop: spacing.xs },
  addBtnText: { color: '#fff', ...typography.bodyBold },
  projectCard: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, overflow: 'hidden' },
  projectHeader: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
  projectName: { ...typography.bodyBold, color: colors.textPrimary },
  projectMeta: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  projectBody: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  taskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.xs },
  taskCheck: { fontSize: 16, marginRight: spacing.sm, color: colors.textPrimary },
  taskRowText: { flex: 1, ...typography.body, color: colors.textPrimary },
  taskRowDone: { textDecorationLine: 'line-through', color: colors.textSecondary },
  taskRowDate: { ...typography.small, color: colors.textSecondary },
  newTaskRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  smallAddBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.textPrimary, alignItems: 'center', justifyContent: 'center' },
  smallAddBtnText: { color: '#fff', fontSize: 18 },
});
