import { AgendaItem, AppState } from '@/types';
import { compareTimes, fromISO, toLocalWeekday } from './date';

// Ndërton listën e agreguar (Projekte + Rutina + Taska individuale) për një datë specifike.
// Kjo është "burimi i vërtetës" për Menu 1 (Sot) dhe Menu 3 (Kalendar/Timeline).
export function buildAgendaForDate(state: AppState, dateISO: string): AgendaItem[] {
  const items: AgendaItem[] = [];

  // 1) Taska projektesh me datë = dateISO
  for (const project of state.projects) {
    for (const task of project.tasks) {
      if (task.date === dateISO) {
        items.push({
          id: `proj-${task.id}`,
          title: task.title,
          notes: task.notes,
          date: task.date,
          time: task.time,
          categoryId: project.categoryId,
          source: 'project',
          sourceRefId: project.id,
          status: task.done ? 'done' : 'pending',
          isMeeting: /meeting|takim/i.test(task.title),
        });
      }
    }
  }

  // 2) Rutina recurring që bie në këtë ditë të javës, dhe ka filluar deri tani (snapshot historik)
  const weekday = toLocalWeekday(fromISO(dateISO));
  for (const r of state.routine.recurring) {
    if (r.createdAt > dateISO) continue; // s'ekzistonte akoma në atë datë
    if (!r.days.includes(weekday)) continue;
    const completion = r.completions[dateISO];
    items.push({
      id: `routine-${r.id}-${dateISO}`,
      title: r.title,
      date: dateISO,
      time: r.time,
      categoryId: r.categoryId,
      source: 'routine',
      sourceRefId: r.id,
      status: completion === 'done' ? 'done' : completion === 'missed' ? 'missed' : 'pending',
    });
  }

  // 3) Taska individuale
  for (const t of state.singleTasks) {
    if (t.date === dateISO) {
      items.push({
        id: `single-${t.id}`,
        title: t.title,
        notes: t.notes,
        date: t.date,
        time: t.time,
        categoryId: t.categoryId,
        source: 'single',
        sourceRefId: t.id,
        status: t.done ? 'done' : t.missed ? 'missed' : 'pending',
      });
    }
  }

  items.sort((a, b) => compareTimes(a.time, b.time));
  return items;
}

// Kthen setin e datave (yyyy-MM-dd) brenda një muaji që kanë të paktën 1 item — për pikat në kalendar.
export function datesWithItemsInMonth(state: AppState, year: number, month: number): Set<string> {
  const dates = new Set<string>();

  for (const project of state.projects) {
    for (const task of project.tasks) {
      const d = new Date(task.date);
      if (d.getFullYear() === year && d.getMonth() === month) dates.add(task.date);
    }
  }
  for (const t of state.singleTasks) {
    const d = new Date(t.date);
    if (d.getFullYear() === year && d.getMonth() === month) dates.add(t.date);
  }
  // rutina: shto çdo ditë të muajit që përputhet me ndonjë weekday të ndonjë rutine
  const daysCount = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysCount; day++) {
    const dt = new Date(year, month, day);
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const weekday = toLocalWeekday(dt);
    for (const r of state.routine.recurring) {
      if (r.createdAt <= iso && r.days.includes(weekday)) {
        dates.add(iso);
        break;
      }
    }
  }
  return dates;
}
