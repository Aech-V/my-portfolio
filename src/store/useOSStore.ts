import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export type AppID = 'explorer' | 'notepad' | 'terminal' | 'settings' | 'startMenu' | 'actionCenter';

export interface WindowInstance {
    id: AppID;
    title: string;
    isOpen: boolean;
    isMinimized: boolean;
    isMaximized: boolean;
    zIndex: number;
    position: { x: number; y: number };
    size: { width: number; height: number };
}

interface OSState {
    isLocked: boolean;
    showCredentials: boolean;
    isDarkMode: boolean;
    currentWallpaper: string;
    maxZIndex: number;
    isMobile: boolean;
    isStartOpen: boolean;
    isActionCenterOpen: boolean;
    windows: Record<AppID, WindowInstance>;
    activeAppOrder: AppID[];
    isContextMenuOpen: boolean;
    contextMenuPos: { x: number; y: number };
    systemVolume: number;
    systemBrightness: number;
    isOnline: boolean;
    batteryLevel: number | null;
    isCharging: boolean;

    setHardwareStatus: (status: { isOnline?: boolean; batteryLevel?: number | null; isCharging?: boolean }) => void;
    setSystemVolume: (vol: number) => void;
    setSystemBrightness: (brightness: number) => void;
    toggleContextMenu: (open: boolean, pos?: { x: number; y: number }) => void;
    unlock: () => void;
    lock: () => void;
    setCredentialsVisibility: (visible: boolean) => void;
    toggleTheme: () => void;
    setMobileMode: (isMobile: boolean) => void;
    toggleStartMenu: () => void;
    toggleActionCenter: () => void;

    openApp: (id: AppID) => void;
    closeApp: (id: AppID) => void;
    minimizeApp: (id: AppID) => void;
    maximizeApp: (id: AppID) => void;
    focusApp: (id: AppID) => void;
    updateWindowPosition: (id: AppID, position: { x: number; y: number }) => void;
}

export const useOSStore = create<OSState>()(persist(((set, get) => ({
    isLocked: true,
    showCredentials: false,
    isDarkMode: true,
    currentWallpaper: '/wallpapers/bloom-dark.jpg',
    maxZIndex: 20,
    isMobile: false,
    isStartOpen: false,
    isActionCenterOpen: false,
    isContextMenuOpen: false,
    contextMenuPos: { x: 0, y: 0 },
    toggleContextMenu: (open, pos = { x: 0, y: 0 }) => set({
        isContextMenuOpen: open,
        contextMenuPos: pos,
        isStartOpen: false,
        isActionCenterOpen: false
    }),
    systemVolume: 65,
    systemBrightness: 100,
    setSystemVolume: (vol) => set({ systemVolume: vol }),
    setSystemBrightness: (brightness) => set({ systemBrightness: brightness }),
    isOnline: true,
    batteryLevel: null,
    isCharging: false,
    setHardwareStatus: (status) => set((state) => ({ ...state, ...status })),

    windows: {
        explorer: { id: 'explorer', title: 'File Explorer', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 20, position: { x: 100, y: 50 }, size: { width: 800, height: 500 } },
        notepad: { id: 'notepad', title: 'Notepad - Biography', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 20, position: { x: 150, y: 100 }, size: { width: 600, height: 450 } },
        terminal: { id: 'terminal', title: 'Command Prompt', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 20, position: { x: 200, y: 150 }, size: { width: 700, height: 400 } },
        settings: { id: 'settings', title: 'Settings', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 20, position: { x: 250, y: 80 }, size: { width: 750, height: 480 } },
        startMenu: { id: 'startMenu', title: 'Start', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 50, position: { x: 0, y: 0 }, size: { width: 0, height: 0 } },
        actionCenter: { id: 'actionCenter', title: 'Quick Settings', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 50, position: { x: 0, y: 0 }, size: { width: 0, height: 0 } },
    },
    activeAppOrder: [],

    unlock: () => set({ isLocked: false }),
    lock: () => set({ isLocked: true, showCredentials: false }),
    setCredentialsVisibility: (visible) => set({ showCredentials: visible }),
    toggleTheme: () => set((state) => ({ isDarkMode: !state.isDarkMode, currentWallpaper: !state.isDarkMode ? '/wallpapers/bloom-dark.jpg' : '/wallpapers/bloom-light.jpg' })),
    setMobileMode: (isMobile) => set({ isMobile }),
    toggleStartMenu: () => set((state) => ({ isStartOpen: !state.isStartOpen, isActionCenterOpen: false })),
    toggleActionCenter: () => set((state) => ({ isActionCenterOpen: !state.isActionCenterOpen, isStartOpen: false })),

    openApp: (id) => set((state) => {
        const nextZ = state.maxZIndex + 1;
        const currentWin = state.windows[id];
        const forceMaximize = state.isMobile;

        return {
            maxZIndex: nextZ,
            isStartOpen: false,
            windows: {
                ...state.windows,
                [id]: { ...currentWin, isOpen: true, isMinimized: false, isMaximized: forceMaximize ? true : currentWin.isMaximized, zIndex: nextZ }
            },
            activeAppOrder: [...state.activeAppOrder.filter(a => a !== id), id]
        };
    }),

    closeApp: (id) => set((state) => ({
        activeAppOrder: state.activeAppOrder.filter(a => a !== id),
        windows: {
            ...state.windows,
            [id]: { ...state.windows[id], isOpen: false }
        }
    })),

    minimizeApp: (id) => set((state) => ({
        windows: {
            ...state.windows,
            [id]: { ...state.windows[id], isMinimized: true }
        }
    })),

    maximizeApp: (id) => set((state) => ({
        windows: {
            ...state.windows,
            [id]: { ...state.windows[id], isMaximized: !state.windows[id].isMaximized }
        }
    })),

    focusApp: (id) => set((state) => {
        const nextZ = state.maxZIndex + 1;
        return {
            maxZIndex: nextZ,
            windows: {
                ...state.windows,
                [id]: { ...state.windows[id], isMinimized: false, zIndex: nextZ }
            },
            activeAppOrder: [...state.activeAppOrder.filter(a => a !== id), id]
        };
    }),

    updateWindowPosition: (id, pos) => set((state) => ({
        windows: {
            ...state.windows,
            [id]: { ...state.windows[id], position: pos }
        }
    }))
})),
    {
        name: 'win11-os-storage',
        partialize: (state) => ({
            isDarkMode: state.isDarkMode,
            currentWallpaper: state.currentWallpaper,
            windows: state.windows,
            activeAppOrder: state.activeAppOrder,
            maxZIndex: state.maxZIndex,
            systemVolume: state.systemVolume,
            systemBrightness: state.systemBrightness
        }),
    }
)
);