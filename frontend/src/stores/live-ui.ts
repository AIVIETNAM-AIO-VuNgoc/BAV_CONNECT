import { create } from 'zustand';

export const useLiveUi = create<{ theme: 'dark' | 'light'; toggleTheme: () => void }>((set) => ({
  theme: 'dark',
  toggleTheme: () => set(({ theme }) => ({ theme: theme === 'dark' ? 'light' : 'dark' })),
}));
