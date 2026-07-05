import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppState,
  Category,
  Project,
  ProjectTask,
  RecurringRoutine,
  SingleTask,
  Weekday,
} from '@/types';
import { DEFAULT_CATEGORIES, defaultRoutineConfig } from '@/data/defaults';
import { generateId } from '@/utils/id';
import { extendedPalette } from '@/theme';

const STORAGE_KEY = 'goals-app-state-v1';

function initialState(): AppState {
  return {
    onboardingDone: false,
    categories: DEFAULT_CATEGORIES,
    projects: [],
    singleTasks: [],
    routine: defaultRoutineConfig(),
    motivationalSeenDates: {},
    notificationsEnabled: false,
  };
}

interface AppContextValue {
  state: AppState;
  loaded: boolean;
  // onboarding
  completeOnboarding: (payload: {
    workSchedule: AppState['routine']['workSchedule'];
    firstRoutines: { title: string; days: Weekday[]; time?: string }[];
    notificationsEnabled: boolean;
  }) => void;
  // categories
  addCategory: (name: string) => Category;
  // projects
  addProject: (name: string, icon: string, categoryId: string) => Project;
  addProjectTask: (projectId: string, task: Omit<ProjectTask, 'id' | 'done'>) => void;
  toggleProjectTask: (projectId: string, taskId: string, done: boolean) => void;
  deleteProject: (projectId: string) => void;
  // single tasks
  addSingleTask: (task: Omit<SingleTask, 'id' | 'done' | 'missed'>) => void;
  deleteSingleTask: (id: string) => void;
  // generic agenda item actions (works across source types)
  markItemDone: (source: 'project' | 'routine' | 'single', refId: string, date: string, taskId?: string) => void;
  markItemMissed: (source: 'project' | 'routine' | 'single', refId: string, date: string, taskId?: string) => void;
  deleteItemPermanently: (source: 'project' | 'routine' | 'single', refId: string, date: string, taskId?: string) => void;
  // routine config
  updateWorkSchedule: (day: Weekday, schedule: AppState['routine']['workSchedule'][Weekday]) => void;
  addRecurringRoutine: (title: string, categoryId: string, days: Weekday[], time?: string) => void;
  deleteRecurringRoutine: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState());
  const [loaded, setLoaded] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setState(JSON.parse(raw));
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  const completeOnboarding: AppContextValue['completeOnboarding'] = useCallback((payload) => {
    setState((prev) => ({
      ...prev,
      onboardingDone: true,
      notificationsEnabled: payload.notificationsEnabled,
      routine: {
        ...prev.routine,
        workSchedule: payload.workSchedule,
        recurring: payload.firstRoutines.map((r) => ({
          id: generateId(),
          title: r.title,
          categoryId: 'zakon',
          days: r.days,
          time: r.time,
          createdAt: new Date().toISOString().slice(0, 10),
          streak: 0,
          completions: {},
        })),
      },
    }));
  }, []);

  const addCategory: AppContextValue['addCategory'] = useCallback((name) => {
    let created: Category;
    setState((prev) => {
      const usedColors = new Set(prev.categories.map((c) => c.color));
      const color = extendedPalette.find((c) => !usedColors.has(c)) ?? extendedPalette[prev.categories.length % extendedPalette.length];
      created = { id: generateId(), name, color, isDefault: false };
      return { ...prev, categories: [...prev.categories, created] };
    });
    return created!;
  }, []);

  const addProject: AppContextValue['addProject'] = useCallback((name, icon, categoryId) => {
    const project: Project = {
      id: generateId(),
      name,
      icon,
      categoryId,
      tasks: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, projects: [...prev.projects, project] }));
    return project;
  }, []);

  const addProjectTask: AppContextValue['addProjectTask'] = useCallback((projectId, task) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, tasks: [...p.tasks, { ...task, id: generateId(), done: false }] }
          : p
      ),
    }));
  }, []);

  const toggleProjectTask: AppContextValue['toggleProjectTask'] = useCallback((projectId, taskId, done) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done } : t)) }
          : p
      ),
    }));
  }, []);

  const deleteProject: AppContextValue['deleteProject'] = useCallback((projectId) => {
    setState((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== projectId) }));
  }, []);

  const addSingleTask: AppContextValue['addSingleTask'] = useCallback((task) => {
    setState((prev) => ({
      ...prev,
      singleTasks: [...prev.singleTasks, { ...task, id: generateId(), done: false, missed: false }],
    }));
  }, []);

  const deleteSingleTask: AppContextValue['deleteSingleTask'] = useCallback((id) => {
    setState((prev) => ({ ...prev, singleTasks: prev.singleTasks.filter((t) => t.id !== id) }));
  }, []);

  const markItemDone: AppContextValue['markItemDone'] = useCallback((source, refId, date, taskId) => {
    setState((prev) => {
      if (source === 'project' && taskId) {
        return {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === refId ? { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: true } : t)) } : p
          ),
        };
      }
      if (source === 'single') {
        return {
          ...prev,
          singleTasks: prev.singleTasks.map((t) => (t.id === refId ? { ...t, done: true, missed: false } : t)),
        };
      }
      if (source === 'routine') {
        return {
          ...prev,
          routine: {
            ...prev.routine,
            recurring: prev.routine.recurring.map((r) => {
              if (r.id !== refId) return r;
              const wasMissed = r.completions[date] === 'missed';
              return {
                ...r,
                completions: { ...r.completions, [date]: 'done' },
                streak: wasMissed ? r.streak : r.streak + 1,
                lastCompletedDate: date,
              };
            }),
          },
        };
      }
      return prev;
    });
  }, []);

  const markItemMissed: AppContextValue['markItemMissed'] = useCallback((source, refId, date, taskId) => {
    setState((prev) => {
      if (source === 'single') {
        return { ...prev, singleTasks: prev.singleTasks.map((t) => (t.id === refId ? { ...t, missed: true, done: false } : t)) };
      }
      if (source === 'routine') {
        return {
          ...prev,
          routine: {
            ...prev.routine,
            recurring: prev.routine.recurring.map((r) =>
              r.id === refId
                ? { ...r, completions: { ...r.completions, [date]: 'missed' }, streak: 0 }
                : r
            ),
          },
        };
      }
      // projekt-taskat s'kanë "missed" të veçantë në spec, thjesht mbeten pending
      return prev;
    });
  }, []);

  const deleteItemPermanently: AppContextValue['deleteItemPermanently'] = useCallback((source, refId, date, taskId) => {
    setState((prev) => {
      if (source === 'project' && taskId) {
        return {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === refId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p
          ),
        };
      }
      if (source === 'single') {
        return { ...prev, singleTasks: prev.singleTasks.filter((t) => t.id !== refId) };
      }
      if (source === 'routine') {
        // "fshije fare" për një rutinë të një dite të vetme = shëno si missed pa thyer streak-un e ardhshëm;
        // fshirja e plotë e rutinës bëhet te Menu 4.
        return {
          ...prev,
          routine: {
            ...prev.routine,
            recurring: prev.routine.recurring.map((r) =>
              r.id === refId ? { ...r, completions: { ...r.completions, [date]: 'missed' } } : r
            ),
          },
        };
      }
      return prev;
    });
  }, []);

  const updateWorkSchedule: AppContextValue['updateWorkSchedule'] = useCallback((day, schedule) => {
    setState((prev) => ({
      ...prev,
      routine: { ...prev.routine, workSchedule: { ...prev.routine.workSchedule, [day]: schedule } },
    }));
  }, []);

  const addRecurringRoutine: AppContextValue['addRecurringRoutine'] = useCallback((title, categoryId, days, time) => {
    const routine: RecurringRoutine = {
      id: generateId(),
      title,
      categoryId,
      days,
      time,
      createdAt: new Date().toISOString().slice(0, 10),
      streak: 0,
      completions: {},
    };
    setState((prev) => ({ ...prev, routine: { ...prev.routine, recurring: [...prev.routine.recurring, routine] } }));
  }, []);

  const deleteRecurringRoutine: AppContextValue['deleteRecurringRoutine'] = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      routine: { ...prev.routine, recurring: prev.routine.recurring.filter((r) => r.id !== id) },
    }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      loaded,
      completeOnboarding,
      addCategory,
      addProject,
      addProjectTask,
      toggleProjectTask,
      deleteProject,
      addSingleTask,
      deleteSingleTask,
      markItemDone,
      markItemMissed,
      deleteItemPermanently,
      updateWorkSchedule,
      addRecurringRoutine,
      deleteRecurringRoutine,
    }),
    [state, loaded]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp duhet përdorur brenda AppProvider');
  return ctx;
}
