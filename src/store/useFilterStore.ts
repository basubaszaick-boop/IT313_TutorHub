import { create } from 'zustand';

import {
  persist,
  createJSONStorage,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CategoryFilter } from '../types/tutoring';

type FilterState = {
  search: string;
  category: CategoryFilter;

  setSearch: (search: string) => void;

  setCategory: (
    category: CategoryFilter
  ) => void;

  resetFilters: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      search: '',
      category: 'All',

      setSearch: (search) => {
        set({ search });
      },

      setCategory: (category) => {
        set({ category });
      },

      resetFilters: () => {
        set({
          search: '',
          category: 'All',
        });
      },
    }),

    {
      name: 'tutorhub-filter-storage',

      storage: createJSONStorage(
        () => AsyncStorage
      ),

      partialize: (state) => ({
        search: state.search,
        category: state.category,
      }),
    }
  )
);