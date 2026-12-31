import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';

const PROJECTS_STORAGE_KEY = '@devspace/projects_v1';

export type ProjectStatus = 'Active' | 'Planning' | 'Completed';
export type ProjectTheme =
  | 'pink'
  | 'sky'
  | 'lavender'
  | 'mint'
  | 'yellow'
  | 'peach'
  | 'indigo'
  | 'sage';

export interface ProjectLink {
  id: string;
  title: string;
  url: string;
}

export interface ProjectResources {
  githubUrl: string;
  figmaUrl: string;
  liveUrl: string;
  otherLinks: ProjectLink[];
}

export interface ProjectTask {
  id: string;
  title: string;
  done: boolean;
}

export interface ProjectNote {
  id: string;
  title: string;
  body: string;
  date: string;
}

export interface EnvVarMeta {
  id: string;
  key: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  tags: string[];
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  theme: ProjectTheme;
  icon: string;
  iconImage?: string;
  resources: ProjectResources;
  tasks: ProjectTask[];
  notes: ProjectNote[];
  envVarKeys: EnvVarMeta[];
}

export interface CreateProjectInput {
  name: string;
  description: string;
  tags: string[];
  status: ProjectStatus;
  theme: ProjectTheme;
  iconImage?: string;
}

// Web fallback for SecureStore since expo-secure-store is native-only
const webSecretFallback = new Map<string, string>();

function buildSecretKey(projectId: string, varId: string): string {
  const safeProj = projectId.replace(/[^a-zA-Z0-9._-]/g, '_');
  const safeVar = varId.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `devspace_env_${safeProj}_${safeVar}`;
}

async function saveSecret(projectId: string, varId: string, value: string): Promise<void> {
  const storageKey = buildSecretKey(projectId, varId);
  if (Platform.OS === 'web') {
    webSecretFallback.set(storageKey, value);
    return;
  }
  await SecureStore.setItemAsync(storageKey, value);
}

async function readSecret(projectId: string, varId: string): Promise<string> {
  const storageKey = buildSecretKey(projectId, varId);
  if (Platform.OS === 'web') {
    return webSecretFallback.get(storageKey) ?? '';
  }
  return (await SecureStore.getItemAsync(storageKey)) ?? '';
}

async function removeSecret(projectId: string, varId: string): Promise<void> {
  const storageKey = buildSecretKey(projectId, varId);
  if (Platform.OS === 'web') {
    webSecretFallback.delete(storageKey);
    return;
  }
  await SecureStore.deleteItemAsync(storageKey);
}

const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'kora-pay',
    name: 'Kora Pay',
    description:
      'Mobile fintech redesign with component library, interactive prototypes, and handoff specs.',
    tags: ['Figma', 'Prototyping', 'iOS'],
    status: 'Active',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-31T13:20:00.000Z',
    theme: 'pink',
    icon: 'wallet-outline',
    resources: {
      githubUrl: 'https://github.com/aryan/kora-pay-mobile',
      figmaUrl: 'https://www.figma.com',
      liveUrl: 'https://korapay.example.com',
      otherLinks: [
        {
          id: 'l1',
          title: 'Apple HIG Guidelines',
          url: 'https://developer.apple.com/design',
        },
      ],
    },
    tasks: [
      { id: 'pt1', title: 'Record prototype walkthrough', done: false },
    ],
    notes: [
      {
        id: 'n1',
        title: 'Checkout flow states',
        body: 'Cart → Address → Payment Sheet → Confirmation. Keep 16px breathing room around primary CTA and soft pastel status pills.',
        date: 'Dec 26',
      },
    ],
    envVarKeys: [
      { id: 'ev1', key: 'STRIPE_PUBLISHABLE_KEY' },
      { id: 'ev2', key: 'API_GATEWAY_URL' },
    ],
  },
  {
    id: 'looma-ui',
    name: 'Looma UI',
    description:
      'Multi-brand design system with pastel tokens and accessibility specs.',
    tags: ['Design System', 'Tokens', 'Figma'],
    status: 'Active',
    createdAt: '2026-12-05T09:00:00.000Z',
    updatedAt: '2026-12-30T18:00:00.000Z',
    theme: 'sky',
    icon: 'color-palette-outline',
    resources: {
      githubUrl: 'https://github.com/aryan/looma-ui',
      figmaUrl: 'https://www.figma.com',
      liveUrl: 'https://loomaui.example.com',
      otherLinks: [],
    },
    tasks: [
      { id: 'pt2', title: 'Audit WCAG AA contrast for mint badges', done: true },
    ],
    notes: [
      {
        id: 'n2',
        title: 'Token naming convention',
        body: 'Use semantic surface/ink pairs rather than raw color scale numbers.',
        date: 'Dec 29',
      },
    ],
    envVarKeys: [{ id: 'ev3', key: 'FIGMA_ACCESS_TOKEN' }],
  },
  {
    id: 'studiokit',
    name: 'StudioKit',
    description: '3D icon pack & editorial landing templates for creative studios.',
    tags: ['Illustrator', 'Blender'],
    status: 'Planning',
    createdAt: '2026-11-28T11:30:00.000Z',
    updatedAt: '2026-12-24T15:00:00.000Z',
    theme: 'lavender',
    icon: 'cube-outline',
    resources: {
      githubUrl: 'https://github.com/aryan/studiokit',
      figmaUrl: 'https://www.figma.com',
      liveUrl: '',
      otherLinks: [],
    },
    tasks: [
      { id: 'pt3', title: 'Render isometric folder & vault icons', done: false },
    ],
    notes: [],
    envVarKeys: [],
  },
  {
    id: 'aryan-design-v3',
    name: 'Aryan.design v3',
    description: 'Personal portfolio with interactive case studies and motion.',
    tags: ['Framer', 'Motion'],
    status: 'Completed',
    createdAt: '2026-10-15T08:00:00.000Z',
    updatedAt: '2026-12-12T20:00:00.000Z',
    theme: 'mint',
    icon: 'sparkles-outline',
    resources: {
      githubUrl: 'https://github.com/aryan/portfolio-v3',
      figmaUrl: '',
      liveUrl: 'https://aryan.design',
      otherLinks: [],
    },
    tasks: [],
    notes: [],
    envVarKeys: [],
  },
];

const DEFAULT_SECRETS: Record<string, Record<string, string>> = {
  'kora-pay': {
    ev1: 'pk_test_51N9xKoraPayDemoKey',
    ev2: 'https://api.korapay.example.com/v1',
  },
  'looma-ui': {
    ev3: 'figd_demo_token_looma_ui',
  },
};

const THEME_ICONS: Record<ProjectTheme, string> = {
  pink: 'wallet-outline',
  sky: 'color-palette-outline',
  lavender: 'cube-outline',
  mint: 'sparkles-outline',
  yellow: 'sunny-outline',
  peach: 'flame-outline',
  indigo: 'layers-outline',
  sage: 'leaf-outline',
};

function persistProjects(projects: Project[]) {
  void AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects)).catch(() => {
    // Ignore storage write errors
  });
}

function nowIso(): string {
  return new Date().toISOString();
}

function todayShort(): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const d = new Date();
  return `${months[d.getMonth()]} ${d.getDate()}`;
}

interface ProjectsState {
  projects: Project[];
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  createProject: (input: CreateProjectInput) => string;
  updateProject: (id: string, updates: Partial<CreateProjectInput>) => void;
  deleteProject: (id: string) => Promise<void>;
  updateResources: (id: string, resources: Partial<ProjectResources>) => void;
  addOtherLink: (projectId: string, title: string, url: string) => void;
  deleteOtherLink: (projectId: string, linkId: string) => void;
  addProjectTask: (projectId: string, title: string) => void;
  updateProjectTask: (projectId: string, taskId: string, title: string) => void;
  toggleProjectTask: (projectId: string, taskId: string) => void;
  deleteProjectTask: (projectId: string, taskId: string) => void;
  addNote: (projectId: string, title: string, body: string) => void;
  updateNote: (projectId: string, noteId: string, title: string, body: string) => void;
  deleteNote: (projectId: string, noteId: string) => void;
  addEnvVar: (projectId: string, key: string, value: string) => Promise<void>;
  deleteEnvVar: (projectId: string, varId: string) => Promise<void>;
  getEnvVarValue: (projectId: string, varId: string) => Promise<string>;
}

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  projects: [],
  isHydrated: false,
  isLoading: false,
  error: null,

  hydrate: async () => {
    if (get().isHydrated) return;
    set({ isLoading: true, error: null });
    try {
      const raw = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Project[];
        set({ projects: parsed, isHydrated: true, isLoading: false });
        return;
      }
      // First launch: seed default projects and seed demo secrets into SecureStore
      for (const [projId, vars] of Object.entries(DEFAULT_SECRETS)) {
        for (const [varId, val] of Object.entries(vars)) {
          await saveSecret(projId, varId, val);
        }
      }
      persistProjects(DEFAULT_PROJECTS);
      set({ projects: DEFAULT_PROJECTS, isHydrated: true, isLoading: false });
    } catch {
      set({
        projects: DEFAULT_PROJECTS,
        isHydrated: true,
        isLoading: false,
        error: 'Could not load saved projects.',
      });
    }
  },

  createProject: (input) => {
    const id = `proj-${Date.now()}`;
    const timestamp = nowIso();
    const newProject: Project = {
      id,
      name: input.name.trim(),
      description: input.description.trim() || 'No description added yet.',
      tags: input.tags.length > 0 ? input.tags : ['Design'],
      status: input.status,
      createdAt: timestamp,
      updatedAt: timestamp,
      theme: input.theme,
      icon: THEME_ICONS[input.theme],
      iconImage: input.iconImage?.trim() || undefined,
      resources: { githubUrl: '', figmaUrl: '', liveUrl: '', otherLinks: [] },
      tasks: [],
      notes: [],
      envVarKeys: [],
    };
    const next = [newProject, ...get().projects];
    set({ projects: next });
    persistProjects(next);
    return id;
  },

  updateProject: (id, updates) => {
    const next = get().projects.map((p) => {
      if (p.id !== id) return p;
      const nextTheme = updates.theme ?? p.theme;
      return {
        ...p,
        ...updates,
        name: updates.name !== undefined ? updates.name.trim() : p.name,
        description:
          updates.description !== undefined ? updates.description.trim() : p.description,
        icon: THEME_ICONS[nextTheme],
        iconImage:
          updates.iconImage !== undefined
            ? updates.iconImage.trim() || undefined
            : p.iconImage,
        updatedAt: nowIso(),
      };
    });
    set({ projects: next });
    persistProjects(next);
  },

  deleteProject: async (id) => {
    const target = get().projects.find((p) => p.id === id);
    if (target) {
      for (const ev of target.envVarKeys) {
        await removeSecret(id, ev.id).catch(() => {});
      }
    }
    const next = get().projects.filter((p) => p.id !== id);
    set({ projects: next });
    persistProjects(next);
  },

  updateResources: (id, resources) => {
    const next = get().projects.map((p) =>
      p.id === id
        ? { ...p, resources: { ...p.resources, ...resources }, updatedAt: nowIso() }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  addOtherLink: (projectId, title, url) => {
    const next = get().projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        resources: {
          ...p.resources,
          otherLinks: [
            ...p.resources.otherLinks,
            { id: `lnk-${Date.now()}`, title: title.trim(), url: url.trim() },
          ],
        },
        updatedAt: nowIso(),
      };
    });
    set({ projects: next });
    persistProjects(next);
  },

  deleteOtherLink: (projectId, linkId) => {
    const next = get().projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        resources: {
          ...p.resources,
          otherLinks: p.resources.otherLinks.filter((l) => l.id !== linkId),
        },
        updatedAt: nowIso(),
      };
    });
    set({ projects: next });
    persistProjects(next);
  },

  addProjectTask: (projectId, title) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            tasks: [...p.tasks, { id: `pt-${Date.now()}`, title: trimmed, done: false }],
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  updateProjectTask: (projectId, taskId, title) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, title: trimmed } : t)),
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  toggleProjectTask: (projectId, taskId) => {
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  deleteProjectTask: (projectId, taskId) => {
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            tasks: p.tasks.filter((t) => t.id !== taskId),
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  addNote: (projectId, title, body) => {
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            notes: [
              {
                id: `note-${Date.now()}`,
                title: title.trim() || 'Untitled Note',
                body: body.trim(),
                date: todayShort(),
              },
              ...p.notes,
            ],
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  updateNote: (projectId, noteId, title, body) => {
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            notes: p.notes.map((n) =>
              n.id === noteId
                ? { ...n, title: title.trim() || 'Untitled Note', body: body.trim() }
                : n
            ),
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  deleteNote: (projectId, noteId) => {
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            notes: p.notes.filter((n) => n.id !== noteId),
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  addEnvVar: async (projectId, key, value) => {
    const cleanKey = key.trim().toUpperCase().replace(/\s+/g, '_');
    if (!cleanKey) return;
    const varId = `ev-${Date.now()}`;
    await saveSecret(projectId, varId, value);
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            envVarKeys: [...p.envVarKeys, { id: varId, key: cleanKey }],
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  deleteEnvVar: async (projectId, varId) => {
    await removeSecret(projectId, varId).catch(() => {});
    const next = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            envVarKeys: p.envVarKeys.filter((ev) => ev.id !== varId),
            updatedAt: nowIso(),
          }
        : p
    );
    set({ projects: next });
    persistProjects(next);
  },

  getEnvVarValue: async (projectId, varId) => {
    return readSecret(projectId, varId);
  },
}));
