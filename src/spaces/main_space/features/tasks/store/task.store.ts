import { create } from 'zustand';
import { TaskFilters, TaskStatus, TaskPriority } from '@core/contracts';

interface TaskStoreState {
  readonly filters: TaskFilters;
  readonly activeStatusFilter: TaskStatus | undefined;
  readonly activePriorityFilter: TaskPriority | undefined;
  readonly searchQuery: string;

  setStatusFilter: (status: TaskStatus | undefined) => void;
  setPriorityFilter: (priority: TaskPriority | undefined) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

/** Store Zustand pour l'etat local de la feature taches (filtres, recherche) */
export const useTaskStore = create<TaskStoreState>((set) => ({
  filters: {},
  activeStatusFilter: undefined,
  activePriorityFilter: undefined,
  searchQuery: '',

  setStatusFilter: (status: TaskStatus | undefined) =>
    set((state) => ({
      activeStatusFilter: status,
      filters: { ...state.filters, status },
    })),

  setPriorityFilter: (priority: TaskPriority | undefined) =>
    set((state) => ({
      activePriorityFilter: priority,
      filters: { ...state.filters, priority },
    })),

  setSearchQuery: (query: string) =>
    set((state) => ({
      searchQuery: query,
      filters: { ...state.filters, search: query || undefined },
    })),

  resetFilters: () =>
    set({
      filters: {},
      activeStatusFilter: undefined,
      activePriorityFilter: undefined,
      searchQuery: '',
    }),
}));
