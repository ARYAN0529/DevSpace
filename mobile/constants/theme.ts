import { LayoutAnimation } from 'react-native';

export function configureSmoothLayout() {
  LayoutAnimation.configureNext(
    LayoutAnimation.create(
      200,
      LayoutAnimation.Types.easeInEaseOut,
      LayoutAnimation.Properties.opacity
    )
  );
}

export const COLORS = {
  bgPaper: '#FAF9F6',
  surface: '#FFFFFF',
  surfaceMuted: '#F3F4F6',
  surfaceSoft: '#F8FAFC',
  borderHairline: '#E2E8F0',
  borderMuted: '#E5E7EB',

  inkPrimary: '#111827',
  inkSecondary: '#334155',
  inkMuted: '#64748B',
  inkPlaceholder: '#94A3B8',

  skyPastel: '#BDE5FC',
  skySoft: '#E0F2FE',
  skyBorder: '#93D5FA',
  skyInk: '#0C4A6E',

  mintPastel: '#9FF0C4',
  mintSoft: '#D1FAE5',
  mintBorder: '#84E3B0',
  mintInk: '#065F46',

  lavenderPastel: '#E5DBFE',
  lavenderSoft: '#F3F0FF',
  lavenderBorder: '#CFC0FA',
  lavenderInk: '#5B21B6',

  pinkPastel: '#FFD8DF',
  pinkSoft: '#FFF1F3',
  pinkBorder: '#FBBCC8',
  pinkInk: '#9F1239',

  yellowPastel: '#FCE89D',
  yellowSoft: '#FFFBEB',
  yellowBorder: '#F6D86E',
  yellowInk: '#78350F',

  successCheck: '#066E51',
  dangerInk: '#DC2626',
} as const;

export const RADII = {
  cardLg: 24,
  cardMd: 20,
  cardSm: 16,
  input: 14,
  pill: 999,
} as const;

export const SHADOWS = {
  subtle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  floating: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;
