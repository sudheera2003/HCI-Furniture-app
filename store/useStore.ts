import { create } from 'zustand'
import { nanoid } from 'nanoid'

// Data Types
export type RoomData = {
  width: number
  length: number
  wallColor: string
  floorColor: string
}

export type FurnitureType = 'chair' | 'table' | 'bed'

export type FurnitureItem = {
  id: string
  type: FurnitureType
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
}

interface AppState {
  // State
  room: RoomData
  furniture: FurnitureItem[]
  selectedId: string | null
  is2D: boolean
  isDragging: boolean
  transformMode: 'translate' | 'rotate' | 'scale'
  isZoomEnabled: boolean
  projectId: string | null
  projectName: string

  // Actions
  setRoomDimensions: (width: number, length: number) => void
  addFurniture: (type: FurnitureType) => void
  updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void
  removeFurniture: (id: string) => void
  selectItem: (id: string | null) => void
  toggleViewMode: () => void
  setDragging: (isDragging: boolean) => void
  setTransformMode: (mode: 'translate' | 'rotate' | 'scale') => void
  loadDesign: (data: { room: RoomData, furniture: FurnitureItem[] }) => void
  setZoomEnabled: (enabled: boolean) => void
  setProjectId: (id: string | null) => void
  setProjectName: (name: string) => void
  reset: () => void
}

// Store Implementation
export const useStore = create<AppState>((set) => ({
  room: { width: 10, length: 12, wallColor: '#ffffff', floorColor: '#808080' },
  furniture: [],
  selectedId: null,
  is2D: false,
  isDragging: false,
  transformMode: 'translate', //default option
  isZoomEnabled: true,
  projectId: null,

  setRoomDimensions: (width, length) =>
    set((state) => ({ room: { ...state.room, width, length } })),

  addFurniture: (type) =>
    set((state) => ({
      furniture: [
        ...state.furniture,
        {
          id: nanoid(),
          type,
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          color: '#ffffff',
        },
      ],
    })),

  updateFurniture: (id, updates) =>
    set((state) => ({
      furniture: state.furniture.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),

  removeFurniture: (id) =>
    set((state) => ({
      furniture: state.furniture.filter((item) => item.id !== id),
      selectedId: null,
    })),

  selectItem: (id) => set({ selectedId: id }),
  toggleViewMode: () => set((state) => ({ is2D: !state.is2D })),
  setDragging: (isDragging) => set({ isDragging }),
  setTransformMode: (mode) => set({ transformMode: mode }),
  loadDesign: (data) => set({ room: data.room, furniture: data.furniture }),
  setZoomEnabled: (enabled) => set({ isZoomEnabled: enabled }),
  setProjectId: (id) => set({ projectId: id }),
  projectName: 'Untitled Project', // Default name

  setProjectName: (name) => set({ projectName: name }),

  reset: () => set({
    room: { width: 10, length: 12, wallColor: '#ffffff', floorColor: '#808080' },
    furniture: [],
    selectedId: null,
    projectId: null,
    projectName: 'Untitled Project', // Reset name also
    is2D: false
  }),
}))