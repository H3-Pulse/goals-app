// Modeli i të dhënave sipas spec-it: Project, Daily Routine, Task individual, Kategori.

export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
  color: string;
  isDefault: boolean;
}

export type ItemSource = 'project' | 'routine' | 'single';

// Një "item" në kuptimin e agreguar që shfaqet te Sot/Kalendar/Timeline.
export interface AgendaItem {
  id: string;
  title: string;
  notes?: string;
  date: string; // ISO date (yyyy-MM-dd)
  time?: string; // HH:mm, opsionale
  categoryId: CategoryId;
  source: ItemSource;
  sourceRefId?: string; // p.sh. projectId ose routineId
  status: 'pending' | 'done' | 'missed';
  isMeeting?: boolean; // për stilin "highlight blu me avatarë" nga Buzi/projekte pune
}

export interface ProjectTask {
  id: string;
  title: string;
  date: string; // yyyy-MM-dd
  time?: string;
  notes?: string;
  done: boolean;
}

export interface Project {
  id: string;
  name: string;
  icon: string; // emoji si ikonë e thjeshtë
  categoryId: CategoryId;
  tasks: ProjectTask[];
  createdAt: string;
}

export interface SingleTask {
  id: string;
  title: string;
  categoryId: CategoryId;
  date: string; // yyyy-MM-dd
  time?: string;
  notes?: string;
  done: boolean;
  missed: boolean;
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Hën ... 6=Dje (indeksim lokal shqip)

export interface WorkDaySchedule {
  isRestDay: boolean;
  start?: string; // HH:mm
  end?: string; // HH:mm
}

export interface RecurringRoutine {
  id: string;
  title: string;
  categoryId: CategoryId;
  days: Weekday[]; // ditët e javës kur përsëritet
  time?: string;
  createdAt: string; // që nga kjo datë fillon të aplikohet (snapshot i historikut)
  streak: number;
  lastCompletedDate?: string;
  completions: Record<string, 'done' | 'missed'>; // date -> status
}

export interface DailyRoutineConfig {
  workSchedule: Record<Weekday, WorkDaySchedule>;
  recurring: RecurringRoutine[];
}

export interface AppState {
  onboardingDone: boolean;
  categories: Category[];
  projects: Project[];
  singleTasks: SingleTask[];
  routine: DailyRoutineConfig;
  motivationalSeenDates: Record<string, string>; // date -> quote text shown
  notificationsEnabled: boolean;
}
