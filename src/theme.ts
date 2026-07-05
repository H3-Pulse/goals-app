// Tema qendrore e app-it. Sfond cream + ngjyra solide për kategoritë,
// siç u përshkrua në spec (goals-app-spec-final.md).

export const colors = {
  background: '#FAF6EF', // sfondi cream
  backgroundAlt: '#F1ECE1',
  card: '#FFFFFF',
  textPrimary: '#1C1D24',
  textSecondary: '#6B6B70',
  textOnDark: '#FFFFFF',
  border: '#E7E1D3',
  success: '#4FAE6D',
  danger: '#E8615A',
  accent: '#5B4FE8',
};

// Paleta default e kategorive (5 fikse), + paletë e zgjeruar për kategori shtesë
// të krijuara nga user-i (harmonizuar me sfondin cream).
export const categoryPalette = {
  Pune: '#1C1D24',
  Biznes: '#5B4FE8',
  Gym: '#F2A93B',
  Personale: '#A9C97F',
  Zakon: '#E8615A',
};

export const extendedPalette = [
  '#3E7CB1', // blu
  '#B15E82', // bordo/rozë
  '#6FA8A0', // jeshil deti
  '#C97B4A', // portokalli i djegur
  '#8C6FB1', // vjollcë
  '#4F8B5B', // jeshile e thelle
  '#D4A24C', // ari
  '#7A6A53', // kafe
  '#5A6B87', // blu gri
  '#B1584F', // tulle
  '#9A8C4F', // ulliri
  '#5F9EA0', // cadetblue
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
  sm: 8,
  md: 16,
  lg: 24,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyBold: { fontSize: 15, fontWeight: '700' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
  smallBold: { fontSize: 13, fontWeight: '700' as const },
};
