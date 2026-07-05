// Tema qendrore e app-it. Kartat me ngjyra solide flat (stil "bold editorial"),
// tipografi e trashë me headline të mëdha, radius bujar dhe pilula kudo.

export const colors = {
  background: '#F2EFE6', // off-white e ngrohtë
  backgroundAlt: '#EAE5D8',
  card: '#FFFFFF',
  ink: '#15161B', // e zeza kryesore — CTA-t primare, tab aktiv
  textPrimary: '#15161B',
  textSecondary: '#6B6F76',
  textOnDark: '#FFFFFF',
  border: '#E3DECF',
  success: '#33C17A',
  danger: '#FF5F6D',
  accent: '#2FB6A8', // teal — linke, states default
};

// Contrast helper: zgjedh tekst të zi ose të bardhë sipas luminancës së sfondit,
// që kartat me ngjyra flat (limon, koral, bezhë) të lexohen si në referencë.
export function contrastText(hex: string): string {
  const c = hex.replace('#', '');
  if (c.length !== 6) return colors.textOnDark;
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return lum > 0.62 ? colors.textPrimary : colors.textOnDark;
}

// Overlay (icon bg / dividers) mbi kartë me ngjyrë — sipas kontrastit të tekstit.
export function overlayOn(hex: string, strength: 'soft' | 'strong' = 'soft'): string {
  const dark = contrastText(hex) === colors.textPrimary;
  if (dark) return strength === 'soft' ? 'rgba(21,22,27,0.08)' : 'rgba(21,22,27,0.14)';
  return strength === 'soft' ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.3)';
}

// Paleta default e kategorive (5 fikse) — blloqe flat të guximshme si në referencë.
export const categoryPalette = {
  Pune: '#15161B', // ink — karta e zezë
  Biznes: '#FF8FA3', // korale/rozë
  Gym: '#CFF443', // limon/chartreuse
  Personale: '#5FD9CB', // teal
  Zakon: '#EADFC0', // bezhë/tan
};

export const extendedPalette = [
  '#F4C550', // ari
  '#8FB8FF', // blu qielli
  '#C9A6FF', // lavandë
  '#FF9F6B', // portokalli
  '#7FE0A7', // jeshile mente
  '#FF7E93', // korale e thellë
  '#A7E63F', // lime
  '#6FC6D8', // cyan
  '#E0A9C9', // roze pluhur
  '#B7A98A', // kafe e çelur
  '#6B7CFF', // indigo
  '#F2E14C', // verdhë
];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 12,
  md: 20,
  lg: 28,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 36, fontWeight: '800' as const, letterSpacing: -0.6 },
  h2: { fontSize: 27, fontWeight: '800' as const, letterSpacing: -0.4 },
  h3: { fontSize: 19, fontWeight: '700' as const, letterSpacing: -0.2 },
  body: { fontSize: 15, fontWeight: '500' as const },
  bodyBold: { fontSize: 15, fontWeight: '700' as const },
  small: { fontSize: 13, fontWeight: '500' as const },
  smallBold: { fontSize: 13, fontWeight: '700' as const },
  eyebrow: { fontSize: 12, fontWeight: '700' as const, letterSpacing: 0.6 },
};
