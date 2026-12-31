import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const COLLECTIONS_STORAGE_KEY = '@devspace/collections_v1';

export type CollectionCategory = 'Site' | 'Theme';

export type CollectionTheme = 'pink' | 'lavender' | 'sky' | 'mint' | 'yellow';

export const COLLECTION_CATEGORIES: CollectionCategory[] = ['Site', 'Theme'];

export interface CollectionResource {
  id: string;
  title: string;
  url: string;
  description: string;
  category: CollectionCategory;
  tags: string[];
  favorite: boolean;
}

export interface CollectionBoard {
  id: string;
  title: string;
  description: string;
  theme: CollectionTheme;
  icon: string;
  iconText?: string;
  backgroundImage?: string;
  resources: CollectionResource[];
}

export const COLLECTION_THEME_STYLES: Record<
  CollectionTheme,
  { bg: string; border: string; iconColor: string; tagBg: string; tagText: string; previewBg: string }
> = {
  pink: {
    bg: '#FFD8DF',
    border: '#FBBCC8',
    iconColor: '#991B1B',
    tagBg: '#FECDD3',
    tagText: '#9F1239',
    previewBg: '#FFF1F2',
  },
  lavender: {
    bg: '#E5DBFE',
    border: '#CFC0FA',
    iconColor: '#6D28D9',
    tagBg: '#DDD6FE',
    tagText: '#5B21B6',
    previewBg: '#F3F0FF',
  },
  sky: {
    bg: '#C4E7FD',
    border: '#9ED8FA',
    iconColor: '#0C4A6E',
    tagBg: '#BAE6FD',
    tagText: '#075985',
    previewBg: '#F0F9FF',
  },
  mint: {
    bg: '#B2F3CE',
    border: '#8FE7B5',
    iconColor: '#065F46',
    tagBg: '#A7F3D0',
    tagText: '#065F46',
    previewBg: '#ECFDF5',
  },
  yellow: {
    bg: '#FCE89D',
    border: '#F6D86E',
    iconColor: '#9A3412',
    tagBg: '#FEF3C7',
    tagText: '#92400E',
    previewBg: '#FFFBEB',
  },
};

const THEME_ICONS: Record<CollectionTheme, string> = {
  pink: 'globe-outline',
  lavender: 'color-palette-outline',
  sky: 'bookmark-outline',
  mint: 'apps-outline',
  yellow: 'layers-outline',
};

const DEFAULT_COLLECTIONS: CollectionBoard[] = [
  {
    id: 'website-inspiration',
    title: 'Website Inspiration',
    description: 'Editorial landing pages, SaaS homepages, and clean web craft.',
    theme: 'pink',
    icon: 'globe-outline',
    resources: [
      {
        id: 'wi-1',
        title: 'Linear Method & UI Craft',
        url: 'https://linear.app',
        description:
          'Principles for keyboard-first speed, subtle borders, and focused SaaS typography.',
        category: 'Site',
        tags: ['saas', 'design-system'],
        favorite: true,
      },
      {
        id: 'wi-2',
        title: 'Stripe Interactive API Docs',
        url: 'https://docs.stripe.com',
        description:
          'Reference layout for inline code examples and copyable environment keys.',
        category: 'Site',
        tags: ['docs', 'typography'],
        favorite: false,
      },
    ],
  },
  {
    id: 'ui-ux-patterns',
    title: 'UI/UX Patterns',
    description: 'Onboarding flows, command palettes, and mobile interaction patterns.',
    theme: 'lavender',
    icon: 'color-palette-outline',
    resources: [
      {
        id: 'ux-1',
        title: 'Raycast Extension Store UI',
        url: 'https://raycast.com',
        description:
          'Clean developer marketplace cards with crisp icon badges and command previews.',
        category: 'Site',
        tags: ['marketplace', 'ui'],
        favorite: true,
      },
      {
        id: 'ux-2',
        title: 'Mobbin Mobile Onboarding Flows',
        url: 'https://mobbin.com',
        description:
          'Progressive disclosure and calm micro-copy patterns for welcome screens.',
        category: 'Site',
        tags: ['onboarding', 'mobile'],
        favorite: false,
      },
    ],
  },
  {
    id: 'type-pairings',
    title: 'Type & Pairings',
    description: 'Display + sans + monospace font combinations for creative apps.',
    theme: 'sky',
    icon: 'text-outline',
    iconText: 'TT',
    resources: [
      {
        id: 'tp-1',
        title: 'Plus Jakarta Sans Specimen',
        url: 'https://fonts.google.com/specimen/Plus+Jakarta+Sans',
        description: 'Geometric humanist sans-serif ideal for clean mobile UI labels.',
        category: 'Site',
        tags: ['typography', 'sans'],
        favorite: false,
      },
    ],
  },
  {
    id: 'color-palettes',
    title: 'Color Palettes',
    description: 'Accessible pastel tokens, contrast checkers, and paper palettes.',
    theme: 'mint',
    icon: 'apps-outline',
    resources: [
      {
        id: 'cp-1',
        title: 'Calm Paper Studio Theme',
        url: '#FAF9F6, #BDE5FC, #9FF0C4, #FCE38A',
        description: 'Warm paper background with sky, mint, and yellow pastel accents.',
        category: 'Theme',
        tags: ['pastel', 'paper'],
        favorite: false,
      },
    ],
  },
  {
    id: '3d-motion',
    title: '3D & Motion',
    description: 'Spring physics, Rive state machines, and Spline scenes.',
    theme: 'yellow',
    icon: 'layers-outline',
    resources: [
      {
        id: 'dm-1',
        title: 'React Native Reanimated Docs',
        url: 'https://docs.swmansion.com/react-native-reanimated/',
        description: '60fps native gesture and layout animation primitives.',
        category: 'Site',
        tags: ['motion', 'react-native'],
        favorite: false,
      },
    ],
  },
];

function persistCollections(collections: CollectionBoard[]) {
  void AsyncStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections)).catch(() => {
    // Ignore storage errors
  });
}

interface CollectionsState {
  collections: CollectionBoard[];
  isHydrated: boolean;
  isLoading: boolean;
  hydrate: () => Promise<void>;
  createCollection: (input: {
    title: string;
    description: string;
    theme: CollectionTheme;
    backgroundImage?: string;
  }) => void;
  updateCollection: (
    id: string,
    input: {
      title: string;
      description: string;
      theme: CollectionTheme;
      backgroundImage?: string;
    }
  ) => void;
  deleteCollection: (id: string) => void;
  addResource: (
    collectionId: string,
    input: Omit<CollectionResource, 'id' | 'favorite'>
  ) => void;
  updateResource: (
    collectionId: string,
    resourceId: string,
    input: Omit<CollectionResource, 'id' | 'favorite'>
  ) => void;
  deleteResource: (collectionId: string, resourceId: string) => void;
  toggleFavorite: (collectionId: string, resourceId: string) => void;
}

export const useCollectionsStore = create<CollectionsState>((set, get) => ({
  collections: [],
  isHydrated: false,
  isLoading: false,

  hydrate: async () => {
    if (get().isHydrated) return;
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(COLLECTIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CollectionBoard[];
        set({ collections: parsed, isHydrated: true, isLoading: false });
        return;
      }
      persistCollections(DEFAULT_COLLECTIONS);
      set({ collections: DEFAULT_COLLECTIONS, isHydrated: true, isLoading: false });
    } catch {
      set({ collections: DEFAULT_COLLECTIONS, isHydrated: true, isLoading: false });
    }
  },

  createCollection: (input) => {
    const next: CollectionBoard[] = [
      ...get().collections,
      {
        id: `col-${Date.now()}`,
        title: input.title.trim(),
        description: input.description.trim(),
        theme: input.theme,
        icon: THEME_ICONS[input.theme],
        backgroundImage: input.backgroundImage?.trim() || undefined,
        resources: [],
      },
    ];
    set({ collections: next });
    persistCollections(next);
  },

  updateCollection: (id, input) => {
    const next = get().collections.map((c) =>
      c.id === id
        ? {
            ...c,
            title: input.title.trim(),
            description: input.description.trim(),
            theme: input.theme,
            icon: c.iconText ? c.icon : THEME_ICONS[input.theme],
            backgroundImage: input.backgroundImage?.trim() || undefined,
          }
        : c
    );
    set({ collections: next });
    persistCollections(next);
  },

  deleteCollection: (id) => {
    const next = get().collections.filter((c) => c.id !== id);
    set({ collections: next });
    persistCollections(next);
  },

  addResource: (collectionId, input) => {
    const next = get().collections.map((c) =>
      c.id === collectionId
        ? {
            ...c,
            resources: [
              {
                id: `res-${Date.now()}`,
                title: input.title.trim(),
                url: input.url.trim(),
                description: input.description.trim(),
                category: input.category,
                tags: input.tags,
                favorite: false,
              },
              ...c.resources,
            ],
          }
        : c
    );
    set({ collections: next });
    persistCollections(next);
  },

  updateResource: (collectionId, resourceId, input) => {
    const next = get().collections.map((c) =>
      c.id === collectionId
        ? {
            ...c,
            resources: c.resources.map((r) =>
              r.id === resourceId
                ? {
                    ...r,
                    title: input.title.trim(),
                    url: input.url.trim(),
                    description: input.description.trim(),
                    category: input.category,
                    tags: input.tags,
                  }
                : r
            ),
          }
        : c
    );
    set({ collections: next });
    persistCollections(next);
  },

  deleteResource: (collectionId, resourceId) => {
    const next = get().collections.map((c) =>
      c.id === collectionId
        ? {
            ...c,
            resources: c.resources.filter((r) => r.id !== resourceId),
          }
        : c
    );
    set({ collections: next });
    persistCollections(next);
  },

  toggleFavorite: (collectionId, resourceId) => {
    const next = get().collections.map((c) =>
      c.id === collectionId
        ? {
            ...c,
            resources: c.resources.map((r) =>
              r.id === resourceId ? { ...r, favorite: !r.favorite } : r
            ),
          }
        : c
    );
    set({ collections: next });
    persistCollections(next);
  },
}));
