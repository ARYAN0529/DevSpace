import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const HOME_TASKS_KEY = '@devspace/home_tasks_v3';

export interface TaskItem {
  id: string;
  title: string;
  project?: string;
  done: boolean;
}

export interface DayTasksMap {
  sun: TaskItem[];
  mon: TaskItem[];
  tue: TaskItem[];
  wed: TaskItem[];
  thu: TaskItem[];
  fri: TaskItem[];
  sat: TaskItem[];
}

export type DayKey = keyof DayTasksMap;

const DEFAULT_TASKS: DayTasksMap = {
  sun: [
    { id: 'y1', title: 'Review mobile grid breakpoints', done: true },
    { id: 'y2', title: 'Sync payment flow wireframes', done: true },
  ],
  mon: [
    { id: 't1', title: 'Audit mobile checkout spacing', done: true },
    { id: 't2', title: 'Refine Figma button variants', done: false },
    { id: 't3', title: 'Export onboarding illustrations', done: false },
  ],
  tue: [
    { id: 'm1', title: 'Update pastel color tokens', done: false },
    { id: 'm2', title: 'Prep design critique deck', done: false },
  ],
  wed: [],
  thu: [],
  fri: [],
  sat: [],
};

interface HomeStoreState {
  tasksByDay: DayTasksMap;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  toggleTask: (day: DayKey, taskId: string) => void;
  addTask: (day: DayKey, title: string, project?: string) => void;
  deleteTask: (day: DayKey, taskId: string) => void;
}

function persistTasks(tasksByDay: DayTasksMap) {
  void AsyncStorage.setItem(HOME_TASKS_KEY, JSON.stringify(tasksByDay)).catch(() => {
    // Ignore storage persistence errors
  });
}

export const useHomeStore = create<HomeStoreState>((set, get) => ({
  tasksByDay: DEFAULT_TASKS,
  isHydrated: false,

  hydrate: async () => {
    if (get().isHydrated) return;
    try {
      const raw = await AsyncStorage.getItem(HOME_TASKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DayTasksMap>;
        set({
          tasksByDay: {
            sun: parsed.sun ?? DEFAULT_TASKS.sun,
            mon: parsed.mon ?? DEFAULT_TASKS.mon,
            tue: parsed.tue ?? DEFAULT_TASKS.tue,
            wed: parsed.wed ?? DEFAULT_TASKS.wed,
            thu: parsed.thu ?? DEFAULT_TASKS.thu,
            fri: parsed.fri ?? DEFAULT_TASKS.fri,
            sat: parsed.sat ?? DEFAULT_TASKS.sat,
          },
          isHydrated: true,
        });
        return;
      }
    } catch {
      // Fall back to default tasks
    }
    set({ isHydrated: true });
  },

  toggleTask: (day, taskId) => {
    const next: DayTasksMap = {
      ...get().tasksByDay,
      [day]: get().tasksByDay[day].map((t) =>
        t.id === taskId ? { ...t, done: !t.done } : t
      ),
    };
    set({ tasksByDay: next });
    persistTasks(next);
  },

  addTask: (day, title, project) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const next: DayTasksMap = {
      ...get().tasksByDay,
      [day]: [
        ...get().tasksByDay[day],
        {
          id: `${day}-${Date.now()}`,
          title: trimmed,
          project,
          done: false,
        },
      ],
    };
    set({ tasksByDay: next });
    persistTasks(next);
  },

  deleteTask: (day, taskId) => {
    const next: DayTasksMap = {
      ...get().tasksByDay,
      [day]: get().tasksByDay[day].filter((t) => t.id !== taskId),
    };
    set({ tasksByDay: next });
    persistTasks(next);
  },
}));
