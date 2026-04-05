import { create } from 'zustand'
import type { Category } from '../types'

interface FiltersState {
  search: string
  categories: Category[]
  needsRevision: boolean
  sortColumn: 'title' | 'createdAt'
  sortDirection: 'asc' | 'desc'
  page: number
  setSearch: (q: string) => void
  toggleCategory: (c: Category) => void
  setNeedsRevision: (v: boolean) => void
  setSortColumn: (col: 'title' | 'createdAt') => void
  setSortDirection: (dir: 'asc' | 'desc') => void
  setPage: (p: number) => void
  resetFilters: () => void
}

export const useFiltersStore = create<FiltersState>((set) => ({
  search: '',
  categories: [],
  needsRevision: false,
  sortColumn: 'createdAt',
  sortDirection: 'desc',
  page: 1,
  setSearch: (search) => set({ search, page: 1 }),
  toggleCategory: (cat) =>
    set((s) => ({
      categories: s.categories.includes(cat)
        ? s.categories.filter((c) => c !== cat)
        : [...s.categories, cat],
      page: 1,
    })),
  setNeedsRevision: (needsRevision) => set({ needsRevision, page: 1 }),
  setSortColumn: (sortColumn) => set({ sortColumn, page: 1 }),
  setSortDirection: (sortDirection) => set({ sortDirection, page: 1 }),
  setPage: (page) => set({ page }),
  resetFilters: () =>
    set({ search: '', categories: [], needsRevision: false, sortColumn: 'createdAt', sortDirection: 'desc', page: 1 }),
}))

interface ThemeState {
  dark: boolean
  toggle: () => void
}

const savedDark = localStorage.getItem('theme') === 'dark'

export const useThemeStore = create<ThemeState>((set) => ({
  dark: savedDark,
  toggle: () =>
    set((s) => {
      const next = !s.dark
      localStorage.setItem('theme', next ? 'dark' : 'light')
      return { dark: next }
    }),
}))
