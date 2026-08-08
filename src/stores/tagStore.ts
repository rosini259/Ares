import { create } from 'zustand'

export interface TagState {
  customTags: string[]
  addCustomTag: (tag: string) => void
}

export const useTagStore = create<TagState>((set) => ({
  customTags: [],
  addCustomTag: (tag) =>
    set((state) =>
      state.customTags.includes(tag) ? state : { customTags: [...state.customTags, tag] },
    ),
}))
