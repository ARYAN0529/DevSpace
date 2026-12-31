import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const VAULT_STORAGE_KEY = '@devspace/vault_v1';

export interface VaultToken {
  id: string;
  title: string;
  badge: string;
  project: string;
  bg: string;
  border: string;
  content: string;
}

export interface VaultShortcut {
  id: string;
  title: string;
  keys: string;
  description: string;
  app: string;
  bg: string;
  border: string;
}

export interface VaultPalette {
  id: string;
  name: string;
  colors: string[];
}

const DEFAULT_TOKENS: VaultToken[] = [
  {
    id: 'tokens-css',
    title: 'tokens.css',
    badge: 'CSS Variables',
    project: 'Kora Pay',
    bg: '#E0F2FE',
    border: '#BAE6FD',
    content: `:root {\n  --radius-card: 20px;\n  --space-gutter: 16px;\n  --shadow-soft: 0 4px 16px rgba(24,24,27,.06);\n}`,
  },
  {
    id: 'pastel-theme',
    title: 'pastel_theme.json',
    badge: 'Figma Tokens',
    project: 'StudioKit',
    bg: '#B2F3CE',
    border: '#8FE7B5',
    content: `{\n  "surface": "#FFFCF8",\n  "primary": "#F4A9C7",\n  "accent-sky": "#BAE6FD"\n}`,
  },
];

const DEFAULT_SHORTCUTS: VaultShortcut[] = [
  {
    id: 's1',
    title: 'Auto Layout',
    keys: 'Shift + A',
    description: 'Wrap selected layers in an auto-layout frame.',
    app: 'Figma',
    bg: '#E5DBFE',
    border: '#CFC0FA',
  },
  {
    id: 's2',
    title: 'Create Component',
    keys: 'Cmd + Alt + K',
    description: 'Convert selection into a reusable component.',
    app: 'Figma',
    bg: '#E0F2FE',
    border: '#BAE6FD',
  },
  {
    id: 's3',
    title: 'Command Palette',
    keys: 'Cmd + K',
    description: 'Open quick navigation & command runner.',
    app: 'VS Code / DevSpace',
    bg: '#FCE89D',
    border: '#F6D86E',
  },
];

const DEFAULT_PALETTES: VaultPalette[] = [
  {
    id: 'p1',
    name: 'Calm Paper Studio',
    colors: ['#FAF9F6', '#BDE5FC', '#9FF0C4', '#FCE38A', '#FFD8DF'],
  },
  {
    id: 'p2',
    name: 'Kora Fintech Pastel',
    colors: ['#0F172A', '#E5DBFE', '#BAE6FD', '#B2F3CE', '#FFFFFF'],
  },
];

interface VaultPersistedData {
  tokens: VaultToken[];
  shortcuts: VaultShortcut[];
  palettes: VaultPalette[];
}

function persistVault(data: VaultPersistedData) {
  void AsyncStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(data)).catch(() => {
    // Ignore storage errors
  });
}

interface VaultState {
  tokens: VaultToken[];
  shortcuts: VaultShortcut[];
  palettes: VaultPalette[];
  isHydrated: boolean;
  isLoading: boolean;
  hydrate: () => Promise<void>;
  addToken: (input: {
    title: string;
    badge: string;
    project: string;
    content: string;
  }) => void;
  deleteToken: (id: string) => void;
  addShortcut: (input: {
    title: string;
    keys: string;
    description: string;
    app: string;
  }) => void;
  deleteShortcut: (id: string) => void;
  addPalette: (input: { name: string; colors: string[] }) => void;
  deletePalette: (id: string) => void;
}

export const useVaultStore = create<VaultState>((set, get) => ({
  tokens: [],
  shortcuts: [],
  palettes: [],
  isHydrated: false,
  isLoading: false,

  hydrate: async () => {
    if (get().isHydrated) return;
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(VAULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<VaultPersistedData>;
        set({
          tokens: parsed.tokens ?? DEFAULT_TOKENS,
          shortcuts: parsed.shortcuts ?? DEFAULT_SHORTCUTS,
          palettes: parsed.palettes ?? DEFAULT_PALETTES,
          isHydrated: true,
          isLoading: false,
        });
        return;
      }
      persistVault({
        tokens: DEFAULT_TOKENS,
        shortcuts: DEFAULT_SHORTCUTS,
        palettes: DEFAULT_PALETTES,
      });
      set({
        tokens: DEFAULT_TOKENS,
        shortcuts: DEFAULT_SHORTCUTS,
        palettes: DEFAULT_PALETTES,
        isHydrated: true,
        isLoading: false,
      });
    } catch {
      set({
        tokens: DEFAULT_TOKENS,
        shortcuts: DEFAULT_SHORTCUTS,
        palettes: DEFAULT_PALETTES,
        isHydrated: true,
        isLoading: false,
      });
    }
  },

  addToken: (input) => {
    const nextTokens: VaultToken[] = [
      {
        id: `tok-${Date.now()}`,
        title: input.title.trim(),
        badge: input.badge.trim() || 'Token',
        project: input.project.trim() || 'DevSpace',
        bg: '#E0F2FE',
        border: '#BAE6FD',
        content: input.content.trim(),
      },
      ...get().tokens,
    ];
    set({ tokens: nextTokens });
    persistVault({
      tokens: nextTokens,
      shortcuts: get().shortcuts,
      palettes: get().palettes,
    });
  },

  deleteToken: (id) => {
    const nextTokens = get().tokens.filter((t) => t.id !== id);
    set({ tokens: nextTokens });
    persistVault({
      tokens: nextTokens,
      shortcuts: get().shortcuts,
      palettes: get().palettes,
    });
  },

  addShortcut: (input) => {
    const nextShortcuts: VaultShortcut[] = [
      {
        id: `sc-${Date.now()}`,
        title: input.title.trim(),
        keys: input.keys.trim(),
        description: input.description.trim(),
        app: input.app.trim() || 'General',
        bg: '#E5DBFE',
        border: '#CFC0FA',
      },
      ...get().shortcuts,
    ];
    set({ shortcuts: nextShortcuts });
    persistVault({
      tokens: get().tokens,
      shortcuts: nextShortcuts,
      palettes: get().palettes,
    });
  },

  deleteShortcut: (id) => {
    const nextShortcuts = get().shortcuts.filter((s) => s.id !== id);
    set({ shortcuts: nextShortcuts });
    persistVault({
      tokens: get().tokens,
      shortcuts: nextShortcuts,
      palettes: get().palettes,
    });
  },

  addPalette: (input) => {
    const nextPalettes: VaultPalette[] = [
      {
        id: `pal-${Date.now()}`,
        name: input.name.trim(),
        colors: input.colors,
      },
      ...get().palettes,
    ];
    set({ palettes: nextPalettes });
    persistVault({
      tokens: get().tokens,
      shortcuts: get().shortcuts,
      palettes: nextPalettes,
    });
  },

  deletePalette: (id) => {
    const nextPalettes = get().palettes.filter((p) => p.id !== id);
    set({ palettes: nextPalettes });
    persistVault({
      tokens: get().tokens,
      shortcuts: get().shortcuts,
      palettes: nextPalettes,
    });
  },
}));
