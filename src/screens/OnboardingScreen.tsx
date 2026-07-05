import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { useApp } from '@/context/AppContext';
import { WEEKDAY_LABELS_SHORT } from '@/data/defaults';
import { colors, radius, spacing, typography } from '@/theme';
import { CategoryChip } from '@/components/CategoryChip';
import { AppState, Weekday } from '@/types';

const SUGGESTED_ROUTINES = ['Gym', 'Lexim', 'Meditim', 'Shëtitje'];

export function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);

  const [workStart, setWorkStart] = useState('09:00');
  const [workEnd, setWorkEnd] = useState('17:00');
  const [workDays, setWorkDays] = useState<Weekday[]>([0, 1, 2, 3, 4]);

  const [chosenRoutines, setChosenRoutines] = useState<string[]>([]);
  const [customRoutine, setCustomRoutine] = useState('');
  const [extraRoutines, setExtraRoutines] = useState<string[]>([]);

  const [notifEnabled, setNotifEnabled] = useState(false);

  function toggleWorkDay(d: Weekday) {
    setWorkDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  function toggleRoutine(name: string) {
    setChosenRoutines((prev) => (prev.includes(name) ? prev.filter((r) => r !== name) : [...prev, name]));
  }

  function addCustomRoutine() {
    if (!customRoutine.trim()) return;
    setExtraRoutines((prev) => [...prev, customRoutine.trim()]);
    setCustomRoutine('');
  }

  async function handleEnableNotifications() {
    try {
      const res = await Notifications.requestPermissionsAsync();
      setNotifEnabled(!!res.granted);
    } catch {
      setNotifEnabled(false);
    }
    finish(true);
  }

  function finish(notif: boolean) {
    const workSchedule: AppState['routine']['workSchedule'] = {} as any;
    for (let d = 0 as Weekday; d <= 6; d = (d + 1) as Weekday) {
      workSchedule[d] = workDays.includes(d)
        ? { isRestDay: false, start: workStart, end: workEnd }
        : { isRestDay: true };
    }
    const allRoutineNames = [...chosenRoutines, ...extraRoutines];
    completeOnboarding({
      workSchedule,
      firstRoutines: allRoutineNames.map((name) => ({ title: name, days: [0, 1, 2, 3, 4, 5, 6] as Weekday[] })),
      notificationsEnabled: notif,
    });
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.xl }]}>
      {step === 0 && (
        <View style={styles.centerStep}>
          <Text style={styles.welcomeTitle}>Përshëndetje Henri 👋</Text>
          <Text style={styles.welcomeBody}>Le ta vëmë jetën tënde në kontroll.</Text>
          <Pressable style={styles.primaryBtn} onPress={() => setStep(1)}>
            <Text style={styles.primaryBtnText}>Fillo</Text>
          </Pressable>
        </View>
      )}

      {step === 1 && (
        <View style={{ flex: 1 }}>
          <Text style={styles.stepTitle}>Orari bazë i punës</Text>
          <Text style={styles.stepSub}>Zgjidh ditët e punës dhe orarin.</Text>
          <View style={styles.chipsRow}>
            {WEEKDAY_LABELS_SHORT.map((label, idx) => (
              <CategoryChip
                key={idx}
                label={label}
                color={colors.accent}
                selected={workDays.includes(idx as Weekday)}
                onPress={() => toggleWorkDay(idx as Weekday)}
              />
            ))}
          </View>
          <Text style={styles.label}>Fillimi</Text>
          <TextInput style={styles.input} value={workStart} onChangeText={setWorkStart} placeholder="09:00" placeholderTextColor={colors.textSecondary} />
          <Text style={styles.label}>Mbarimi</Text>
          <TextInput style={styles.input} value={workEnd} onChangeText={setWorkEnd} placeholder="17:00" placeholderTextColor={colors.textSecondary} />
          <Pressable style={styles.primaryBtn} onPress={() => setStep(2)}>
            <Text style={styles.primaryBtnText}>Vazhdo</Text>
          </Pressable>
        </View>
      )}

      {step === 2 && (
        <ScrollView style={{ flex: 1 }}>
          <Text style={styles.stepTitle}>Rutina e parë</Text>
          <Text style={styles.stepSub}>Zgjidh ato që të interesojnë (mund t'i kalosh).</Text>
          <View style={styles.chipsRow}>
            {SUGGESTED_ROUTINES.map((r) => (
              <CategoryChip key={r} label={r} color={colors.accent} selected={chosenRoutines.includes(r)} onPress={() => toggleRoutine(r)} />
            ))}
            {extraRoutines.map((r) => (
              <CategoryChip key={r} label={r} color={colors.accent} selected onPress={() => {}} />
            ))}
          </View>
          <View style={styles.newRoutineRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="Shto tjetër..."
              placeholderTextColor={colors.textSecondary}
              value={customRoutine}
              onChangeText={setCustomRoutine}
            />
            <Pressable style={styles.smallAddBtn} onPress={addCustomRoutine}>
              <Text style={styles.smallAddBtnText}>+</Text>
            </Pressable>
          </View>
          <Pressable style={styles.primaryBtn} onPress={() => setStep(3)}>
            <Text style={styles.primaryBtnText}>Vazhdo</Text>
          </Pressable>
          <Pressable style={styles.skipBtn} onPress={() => setStep(3)}>
            <Text style={styles.skipBtnText}>Kalo</Text>
          </Pressable>
        </ScrollView>
      )}

      {step === 3 && (
        <View style={styles.centerStep}>
          <Text style={styles.stepTitle}>Aktivizo njoftimet</Text>
          <Text style={styles.stepSub}>Të dërgojmë fjalën motivuese çdo mëngjes në 07:00?</Text>
          <Pressable style={styles.primaryBtn} onPress={handleEnableNotifications}>
            <Text style={styles.primaryBtnText}>Aktivizo</Text>
          </Pressable>
          <Pressable style={styles.skipBtn} onPress={() => finish(false)}>
            <Text style={styles.skipBtnText}>Më vonë</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  centerStep: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  welcomeTitle: { ...typography.h1, color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.sm },
  welcomeBody: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl },
  stepTitle: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  stepSub: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md },
  label: { ...typography.smallBold, color: colors.textSecondary, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  newRoutineRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  smallAddBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.textPrimary, alignItems: 'center', justifyContent: 'center', marginLeft: spacing.sm },
  smallAddBtnText: { color: '#fff', fontSize: 20 },
  primaryBtn: { backgroundColor: colors.textPrimary, borderRadius: radius.md, paddingVertical: spacing.md, alignItems: 'center', marginTop: spacing.md, width: '100%' },
  primaryBtnText: { color: '#fff', ...typography.bodyBold },
  skipBtn: { alignItems: 'center', paddingVertical: spacing.md },
  skipBtnText: { ...typography.body, color: colors.textSecondary },
});
