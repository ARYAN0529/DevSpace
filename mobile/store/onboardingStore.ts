import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const ONBOARDING_STORAGE_KEY = '@devspace/onboarding_completed';
const USER_NAME_STORAGE_KEY = '@devspace/user_name';

interface OnboardingState {
  hasCompletedOnboarding: boolean;
  userName: string;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setUserName: (name: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  hasCompletedOnboarding: false,
  userName: '',
  isHydrated: false,
  hydrate: async () => {
    if (get().isHydrated) return;
    try {
      const [completed, storedName] = await Promise.all([
        AsyncStorage.getItem(ONBOARDING_STORAGE_KEY),
        AsyncStorage.getItem(USER_NAME_STORAGE_KEY),
      ]);
      set({
        hasCompletedOnboarding: completed === 'true',
        userName: storedName ?? '',
        isHydrated: true,
      });
    } catch {
      set({ isHydrated: true });
    }
  },
  setUserName: async (name: string) => {
    const clean = name.trim();
    set({ userName: clean });
    try {
      await AsyncStorage.setItem(USER_NAME_STORAGE_KEY, clean);
    } catch {
      // Ignore storage write errors so navigation still proceeds
    }
  },
  completeOnboarding: async () => {
    set({ hasCompletedOnboarding: true });
    try {
      await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage write errors so navigation still proceeds
    }
  },
  resetOnboarding: async () => {
    set({ hasCompletedOnboarding: false });
    try {
      await AsyncStorage.removeItem(ONBOARDING_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
}));
