import { create } from 'zustand';

interface DemoStore {
  isDemoMode: boolean;
  setDemoMode: (val: boolean) => void;
}

export const useDemoStore = create<DemoStore>((set) => ({
  isDemoMode: false,
  setDemoMode: (val) => set({ isDemoMode: val }),
}));
