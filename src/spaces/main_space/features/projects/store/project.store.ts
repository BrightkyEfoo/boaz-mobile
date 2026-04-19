import { create } from 'zustand';
import { ProjectFilters, ProjectStatus } from '@core/contracts';

interface ProjectStoreState {
  readonly filters: ProjectFilters;
  readonly activeStatusFilter: ProjectStatus | undefined;
  readonly searchQuery: string;

  setStatusFilter: (status: ProjectStatus | undefined) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

/** Store Zustand pour l'etat local de la feature projets (filtres, recherche) */
export const useProjectStore = create<ProjectStoreState>((set) => ({
  filters: {},
  activeStatusFilter: undefined,
  searchQuery: '',

  setStatusFilter: (status: ProjectStatus | undefined) =>
    set({
      activeStatusFilter: status,
      filters: { status },
    }),

  setSearchQuery: (query: string) =>
    set((state) => ({
      searchQuery: query,
      filters: { ...state.filters, search: query || undefined },
    })),

  resetFilters: () =>
    set({
      filters: {},
      activeStatusFilter: undefined,
      searchQuery: '',
    }),
}));
