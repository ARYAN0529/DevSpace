import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const LEARNING_STORAGE_KEY = '@devspace/learning_2027_v1';

export type LearningPriority = 'High' | 'Medium' | 'Low';
export type LearningStatus = 'Completed' | 'In Progress' | 'Reviewed';

export interface PlannedGoal {
  id: string;
  title: string;
  tech: string;
  priority: LearningPriority;
  completed: boolean;
}

export interface ActualLearningEntry {
  id: string;
  topic: string;
  dateCompleted: string;
  notes: string;
  resourceUrl: string;
  status: LearningStatus;
}

export interface MonthLearningData {
  plannedGoals: PlannedGoal[];
  actualLogs: ActualLearningEntry[];
}

export interface MonthMeta {
  key: string;
  name: string;
  short: string;
}

export const MONTHS_2027: MonthMeta[] = [
  { key: '2027-01', name: 'January', short: 'Jan' },
  { key: '2027-02', name: 'February', short: 'Feb' },
  { key: '2027-03', name: 'March', short: 'Mar' },
  { key: '2027-04', name: 'April', short: 'Apr' },
  { key: '2027-05', name: 'May', short: 'May' },
  { key: '2027-06', name: 'June', short: 'Jun' },
  { key: '2027-07', name: 'July', short: 'Jul' },
  { key: '2027-08', name: 'August', short: 'Aug' },
  { key: '2027-09', name: 'September', short: 'Sep' },
  { key: '2027-10', name: 'October', short: 'Oct' },
  { key: '2027-11', name: 'November', short: 'Nov' },
  { key: '2027-12', name: 'December', short: 'Dec' },
];

function createEmptyMonth(): MonthLearningData {
  return { plannedGoals: [], actualLogs: [] };
}

function buildInitialData(): Record<string, MonthLearningData> {
  const map: Record<string, MonthLearningData> = {};
  for (const m of MONTHS_2027) {
    map[m.key] = createEmptyMonth();
  }

  map['2027-01'] = {
    plannedGoals: [
      {
        id: 'g-jan-1',
        title: 'Figma Variables & Multi-Brand Modes',
        tech: 'Figma',
        priority: 'High',
        completed: true,
      },
      {
        id: 'g-jan-2',
        title: 'Micro-interactions with Reanimated',
        tech: 'React Native',
        priority: 'Medium',
        completed: false,
      },
      {
        id: 'g-jan-3',
        title: 'Accessible Contrast & Type Scale',
        tech: 'Design Systems',
        priority: 'Low',
        completed: false,
      },
    ],
    actualLogs: [
      {
        id: 'a-jan-1',
        topic: 'Semantic Color Token Architecture',
        dateCompleted: 'Jan 12, 2027',
        notes: 'Built light/pastel surface and ink pairs with clean aliasing in Figma.',
        resourceUrl: 'https://help.figma.com/hc/en-us/articles/15339657135383',
        status: 'Completed',
      },
    ],
  };

  map['2027-02'] = {
    plannedGoals: [
      {
        id: 'g-feb-1',
        title: 'Supabase Row-Level Security Patterns',
        tech: 'Supabase',
        priority: 'High',
        completed: true,
      },
      {
        id: 'g-feb-2',
        title: 'Gesture Handler Bottom Sheets',
        tech: 'Expo',
        priority: 'Medium',
        completed: true,
      },
    ],
    actualLogs: [
      {
        id: 'a-feb-1',
        topic: 'Postgres RLS Policies for Multi-Device Sync',
        dateCompleted: 'Feb 18, 2027',
        notes: 'Tested auth.uid() policies for user-owned workspace rows.',
        resourceUrl: 'https://supabase.com/docs/guides/auth/row-level-security',
        status: 'Reviewed',
      },
    ],
  };

  return map;
}

function persistLearning(months: Record<string, MonthLearningData>) {
  void AsyncStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(months)).catch(() => {
    // Ignore storage errors
  });
}

interface LearningState {
  months: Record<string, MonthLearningData>;
  selectedMonth: string;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setSelectedMonth: (monthKey: string) => void;
  addPlannedGoal: (
    monthKey: string,
    input: { title: string; tech: string; priority: LearningPriority }
  ) => void;
  updatePlannedGoal: (
    monthKey: string,
    goalId: string,
    input: { title: string; tech: string; priority: LearningPriority }
  ) => void;
  togglePlannedGoal: (monthKey: string, goalId: string) => void;
  deletePlannedGoal: (monthKey: string, goalId: string) => void;
  addActualLog: (
    monthKey: string,
    input: Omit<ActualLearningEntry, 'id'>
  ) => void;
  updateActualLog: (
    monthKey: string,
    logId: string,
    input: Omit<ActualLearningEntry, 'id'>
  ) => void;
  deleteActualLog: (monthKey: string, logId: string) => void;
}

export const useLearningStore = create<LearningState>((set, get) => ({
  months: buildInitialData(),
  selectedMonth: '2027-01',
  isHydrated: false,

  hydrate: async () => {
    if (get().isHydrated) return;
    try {
      const raw = await AsyncStorage.getItem(LEARNING_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, MonthLearningData>;
        const merged = buildInitialData();
        for (const m of MONTHS_2027) {
          if (parsed[m.key]) {
            merged[m.key] = {
              plannedGoals: parsed[m.key].plannedGoals ?? [],
              actualLogs: parsed[m.key].actualLogs ?? [],
            };
          } else {
            merged[m.key] = createEmptyMonth();
          }
        }
        set({ months: merged, isHydrated: true });
        return;
      }
    } catch {
      // Fallback to initial data
    }
    set({ isHydrated: true });
  },

  setSelectedMonth: (monthKey) => set({ selectedMonth: monthKey }),

  addPlannedGoal: (monthKey, input) => {
    const current = get().months[monthKey] ?? createEmptyMonth();
    const nextMonths = {
      ...get().months,
      [monthKey]: {
        ...current,
        plannedGoals: [
          ...current.plannedGoals,
          {
            id: `goal-${Date.now()}`,
            title: input.title.trim(),
            tech: input.tech.trim() || 'General',
            priority: input.priority,
            completed: false,
          },
        ],
      },
    };
    set({ months: nextMonths });
    persistLearning(nextMonths);
  },

  updatePlannedGoal: (monthKey, goalId, input) => {
    const current = get().months[monthKey] ?? createEmptyMonth();
    const nextMonths = {
      ...get().months,
      [monthKey]: {
        ...current,
        plannedGoals: current.plannedGoals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                title: input.title.trim(),
                tech: input.tech.trim() || 'General',
                priority: input.priority,
              }
            : g
        ),
      },
    };
    set({ months: nextMonths });
    persistLearning(nextMonths);
  },

  togglePlannedGoal: (monthKey, goalId) => {
    const current = get().months[monthKey] ?? createEmptyMonth();
    const nextMonths = {
      ...get().months,
      [monthKey]: {
        ...current,
        plannedGoals: current.plannedGoals.map((g) =>
          g.id === goalId ? { ...g, completed: !g.completed } : g
        ),
      },
    };
    set({ months: nextMonths });
    persistLearning(nextMonths);
  },

  deletePlannedGoal: (monthKey, goalId) => {
    const current = get().months[monthKey] ?? createEmptyMonth();
    const nextMonths = {
      ...get().months,
      [monthKey]: {
        ...current,
        plannedGoals: current.plannedGoals.filter((g) => g.id !== goalId),
      },
    };
    set({ months: nextMonths });
    persistLearning(nextMonths);
  },

  addActualLog: (monthKey, input) => {
    const current = get().months[monthKey] ?? createEmptyMonth();
    const nextMonths = {
      ...get().months,
      [monthKey]: {
        ...current,
        actualLogs: [
          {
            id: `log-${Date.now()}`,
            topic: input.topic.trim(),
            dateCompleted: input.dateCompleted.trim() || 'Today',
            notes: input.notes.trim(),
            resourceUrl: input.resourceUrl.trim(),
            status: input.status,
          },
          ...current.actualLogs,
        ],
      },
    };
    set({ months: nextMonths });
    persistLearning(nextMonths);
  },

  updateActualLog: (monthKey, logId, input) => {
    const current = get().months[monthKey] ?? createEmptyMonth();
    const nextMonths = {
      ...get().months,
      [monthKey]: {
        ...current,
        actualLogs: current.actualLogs.map((l) =>
          l.id === logId
            ? {
                ...l,
                topic: input.topic.trim(),
                dateCompleted: input.dateCompleted.trim() || 'Today',
                notes: input.notes.trim(),
                resourceUrl: input.resourceUrl.trim(),
                status: input.status,
              }
            : l
        ),
      },
    };
    set({ months: nextMonths });
    persistLearning(nextMonths);
  },

  deleteActualLog: (monthKey, logId) => {
    const current = get().months[monthKey] ?? createEmptyMonth();
    const nextMonths = {
      ...get().months,
      [monthKey]: {
        ...current,
        actualLogs: current.actualLogs.filter((l) => l.id !== logId),
      },
    };
    set({ months: nextMonths });
    persistLearning(nextMonths);
  },
}));
