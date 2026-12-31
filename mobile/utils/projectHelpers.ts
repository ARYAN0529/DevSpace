import { Linking } from 'react-native';

import { ProjectTheme } from '@/store/projectsStore';

export const PROJECT_THEME_STYLES: Record<
  ProjectTheme,
  { bg: string; border: string; iconColor: string }
> = {
  pink: { bg: '#FFD8DF', border: '#FBBCC8', iconColor: '#991B1B' },
  sky: { bg: '#C4E7FD', border: '#9ED8FA', iconColor: '#0C4A6E' },
  lavender: { bg: '#E5DBFE', border: '#CFC0FA', iconColor: '#5B21B6' },
  mint: { bg: '#B2F3CE', border: '#8FE7B5', iconColor: '#065F46' },
  yellow: { bg: '#FCE89D', border: '#F6D86E', iconColor: '#92400E' },
  peach: { bg: '#FED7AA', border: '#FDBA74', iconColor: '#9A3412' },
  indigo: { bg: '#C7D2FE', border: '#A5B4FC', iconColor: '#3730A3' },
  sage: { bg: '#D9F99D', border: '#BEF264', iconColor: '#3F6212' },
};

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function formatRelativeUpdated(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Updated recently';
  const diffMs = Date.now() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Updated just now';
  if (diffMins < 60) return `Updated ${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Updated ${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Updated yesterday';
  return `Updated ${formatShortDate(iso)}`;
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidUrl(raw: string): boolean {
  const normalized = normalizeUrl(raw);
  if (!normalized) return true; // optional empty URL is valid
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(normalized);
}

export async function openExternalUrl(raw: string): Promise<boolean> {
  const normalized = normalizeUrl(raw);
  if (!normalized) return false;
  try {
    await Linking.openURL(normalized);
    return true;
  } catch {
    return false;
  }
}
