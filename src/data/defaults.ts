import { Category, DailyRoutineConfig, Weekday } from '@/types';
import { categoryPalette } from '@/theme';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'pune', name: 'Punë', color: categoryPalette.Pune, isDefault: true },
  { id: 'biznes', name: 'Biznes', color: categoryPalette.Biznes, isDefault: true },
  { id: 'gym', name: 'Gym / Shëndet', color: categoryPalette.Gym, isDefault: true },
  { id: 'personale', name: 'Personale', color: categoryPalette.Personale, isDefault: true },
  { id: 'zakon', name: 'Zakon / Rutinë', color: categoryPalette.Zakon, isDefault: true },
];

export const WEEKDAY_LABELS_SHORT = ['Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht', 'Dje'];
export const WEEKDAY_LABELS_FULL = [
  'E Hënë',
  'E Martë',
  'E Mërkurë',
  'E Enjte',
  'E Premte',
  'E Shtunë',
  'E Diel',
];

export const MONTH_LABELS = [
  'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
  'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor',
];

export function defaultRoutineConfig(): DailyRoutineConfig {
  const workSchedule = {} as DailyRoutineConfig['workSchedule'];
  for (let d = 0 as Weekday; d <= 6; d = (d + 1) as Weekday) {
    workSchedule[d] = d < 5
      ? { isRestDay: false, start: '09:00', end: '17:00' }
      : { isRestDay: true };
  }
  return { workSchedule, recurring: [] };
}

// Fjali motivuese ditore, me tema të ndryshme (karrierë / biznes / gym), pa u përsëritur shpejt.
export const MOTIVATIONAL_QUOTES: { title: string; body: string }[] = [
  { title: 'Çdo ditë numëron.', body: 'Një hap i vogël sot vlen më shumë se një plan i madh nesër.' },
  { title: 'Ndërto pa u dukur.', body: 'Puna e vërtetë ndodh kur askush s\u2019po shikon.' },
  { title: 'Disiplina fiton.', body: 'Motivimi vjen e shkon — rutina të mban në rrugë.' },
  { title: 'Trupi para mendjes.', body: 'Një orë stërvitje e bën ditën më të qartë.' },
  { title: 'Fokus, jo kaos.', body: 'Zgjidh një gjë të vetme dhe përfundoje mirë.' },
  { title: 'Progresi është i heshtur.', body: 'S\u2019duket menjëherë, por po ndodh çdo ditë që vazhdon.' },
  { title: 'Biznesi ndërtohet ngadalë.', body: 'Sot vetëm një klient, nesër një sistem i tërë.' },
  { title: 'Mos prit momentin perfekt.', body: 'Fillo me atë që ke, aty ku je.' },
  { title: 'Konsistenca > intensiteti.', body: 'Më mirë pak çdo ditë, se shumë një herë në muaj.' },
  { title: 'Ti je projekti kryesor.', body: 'Investo në veten para se të investosh diku tjetër.' },
];

export function motivationalForDate(dateISO: string): { title: string; body: string } {
  // Përzgjedhje deterministe bazuar në datë, që të mos përsëritet rastësisht.
  let hash = 0;
  for (let i = 0; i < dateISO.length; i++) hash = (hash * 31 + dateISO.charCodeAt(i)) >>> 0;
  return MOTIVATIONAL_QUOTES[hash % MOTIVATIONAL_QUOTES.length];
}
