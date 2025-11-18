import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TutorialState {
  isTutorialMode: boolean;
  toggleTutorialMode: () => void;
}

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set) => ({
      isTutorialMode: false,
      toggleTutorialMode: () => {
        set((state) => ({ isTutorialMode: !state.isTutorialMode }));
      },
    }),
    {
      name: 'wondersys-tutorial-storage',
    }
  )
);

