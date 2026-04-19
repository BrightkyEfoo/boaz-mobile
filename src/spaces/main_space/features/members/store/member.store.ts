import { create } from 'zustand';
import { MemberFilters } from '@core/contracts';

interface MemberStoreState {
  readonly filters: MemberFilters;
  readonly searchQuery: string;
  readonly activeDepartmentFilter: string | undefined;

  setDepartmentFilter: (department: string | undefined) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

/** Store Zustand pour l'etat local de la feature membres (filtres, recherche) */
export const useMemberStore = create<MemberStoreState>((set) => ({
  filters: {},
  searchQuery: '',
  activeDepartmentFilter: undefined,

  setDepartmentFilter: (department: string | undefined) =>
    set({
      activeDepartmentFilter: department,
      filters: { department },
    }),

  setSearchQuery: (query: string) =>
    set((state) => ({
      searchQuery: query,
      filters: { ...state.filters, search: query || undefined },
    })),

  resetFilters: () =>
    set({
      filters: {},
      searchQuery: '',
      activeDepartmentFilter: undefined,
    }),
}));
