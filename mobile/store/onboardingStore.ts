import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const ONBOARDING_STORAGE_KEY = '@devspace/onboarding_completed';

interface OnboardingState {
  hasCompletedOnboarding: boolean;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  hasCompletedOnboarding: false,
  isHydrated: false,
  hydrate: async () => {
    if (get().isHydrated) return;
    try {
      const value = await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY);
      set({
        hasCompletedOnboarding: value === 'true',
        isHydrated: true,
      });
    } catch {
      set({ isHydrated: true });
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
