'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { appRegistry, AppID, isAppID } from '@/lib/app-registry';
import { useAppSessionsStore } from './useAppSessionsStore';
import { resolveWebAddress, parseRepository } from '@/lib/web-address';
import { shellStorage } from '@/lib/shell-storage';
import { boundWindow, type Size, type WindowRect, type SnapSide } from '@/lib/window-geometry';
export type { AppID } from '@/lib/app-registry';

export interface WindowInstance {
    id: AppID; title: string; isOpen: boolean; isMinimized: boolean; isMaximized: boolean;
    zIndex: number; position: { x: number; y: number }; size: { width: number; height: number };
    snap: SnapSide | null;
}
interface OSState {
    isLocked: boolean; showCredentials: boolean; isDarkMode: boolean; currentWallpaper: string;
    maxZIndex: number; isMobile: boolean; isStartOpen: boolean; isActionCenterOpen: boolean;
    windows: Record<AppID, WindowInstance>; activeAppOrder: AppID[]; focusedAppId: AppID | null; focusHistory: AppID[];
    isContextMenuOpen: boolean; contextMenuPos: { x: number; y: number };
    systemVolume: number; systemBrightness: number; isOnline: boolean; batteryLevel: number | null; isCharging: boolean;
    githubRepoUrl: string;
    viewport: Size; desktopSnapshot: { ids: AppID[]; focus: AppID | null } | null;
    desktopIconsVisible: boolean;
    reduceMotion: boolean; setReduceMotion: (value: boolean) => void; resetDisplay: () => void;
    setViewport: (size: Size) => void; setWindowGeometry: (id: AppID, rect: WindowRect) => void;
    snapApp: (id: AppID, side: SnapSide) => void; restoreApp: (id: AppID) => void;
    resetLayout: () => void; toggleDesktop: () => void; toggleDesktopIcons: () => void;
    launchUrl: (url: string) => 'embedded' | 'external';
    openRepository: (url: string) => void;
    openNoteInNotepad: (note: { id: string | null; title: string; content: string }) => void;
    updateAppTitle: (id: AppID, title: string) => void;
    setHardwareStatus: (status: { isOnline?: boolean; batteryLevel?: number | null; isCharging?: boolean }) => void;
    setSystemVolume: (vol: number) => void; setSystemBrightness: (value: number) => void;
    toggleContextMenu: (open: boolean, pos?: { x: number; y: number }) => void;
    unlock: () => void; lock: () => void; setCredentialsVisibility: (visible: boolean) => void;
    toggleTheme: () => void; setMobileMode: (mobile: boolean) => void;
    setStartMenuOpen: (open: boolean) => void; setActionCenterOpen: (open: boolean) => void; closeMenus: () => void;
    openApp: (id: AppID) => void; closeApp: (id: AppID) => void; minimizeApp: (id: AppID) => void;
    maximizeApp: (id: AppID) => void; focusApp: (id: AppID) => void; showDesktop: () => void;
    updateWindowPosition: (id: AppID, position: { x: number; y: number }) => void;
}
const initialWindows = Object.fromEntries(appRegistry.map(app => [app.id, {
    id: app.id, title: app.title, isOpen: false, isMinimized: false, isMaximized: false,
    zIndex: 20, position: { ...app.position }, size: { ...app.size }, snap: null,
}])) as Record<AppID, WindowInstance>;
const closedMenus = { isStartOpen: false, isActionCenterOpen: false, isContextMenuOpen: false };
function previousFocus(state: OSState, windows: OSState['windows']) {
    return [...state.focusHistory].reverse().find(id => windows[id]?.isOpen && !windows[id].isMinimized) ?? null;
}
function restoreOS(saved: unknown, current: OSState): OSState {
    if (!saved || typeof saved !== 'object') return current;
    const data = saved as Partial<OSState>;
    const windows = { ...initialWindows };
    for (const app of appRegistry) {
        const win = data.windows?.[app.id];
        if (win) windows[app.id] = {
            ...windows[app.id], isOpen: win.isOpen === true, isMinimized: win.isMinimized === true,
            isMaximized: win.isMaximized === true, title: typeof win.title === 'string' ? win.title : app.title,
            position: win.position && Number.isFinite(win.position.x) && Number.isFinite(win.position.y) ? win.position : windows[app.id].position,
            size: win.size && Number.isFinite(win.size.width) && Number.isFinite(win.size.height) ? win.size : windows[app.id].size,
            snap: win.snap === 'left' || win.snap === 'right' ? win.snap : null,
        };
    }
    const order = Array.isArray(data.activeAppOrder) ? data.activeAppOrder.filter(isAppID).filter(id => windows[id].isOpen) : [];
    const activeAppOrder = [...new Set([...order, ...appRegistry.filter(app => windows[app.id].isOpen).map(app => app.id)])];
    const history = Array.isArray(data.focusHistory) ? [...new Set(data.focusHistory.filter(isAppID))] : activeAppOrder;
    history.forEach((id, index) => { windows[id] = { ...windows[id], zIndex: 20 + index }; });
    const focus = data.focusedAppId && isAppID(data.focusedAppId) && windows[data.focusedAppId].isOpen && !windows[data.focusedAppId].isMinimized
        ? data.focusedAppId : [...history].reverse().find(id => windows[id].isOpen && !windows[id].isMinimized) ?? null;
    return {
        ...current, windows, activeAppOrder, focusHistory: history, focusedAppId: focus, maxZIndex: 20 + history.length,
        isDarkMode: data.isDarkMode ?? current.isDarkMode,
        currentWallpaper: typeof data.currentWallpaper === 'string' ? data.currentWallpaper : current.currentWallpaper,
        systemVolume: typeof data.systemVolume === 'number' ? Math.max(0, Math.min(100, data.systemVolume)) : current.systemVolume,
        systemBrightness: typeof data.systemBrightness === 'number' ? Math.max(20, Math.min(100, data.systemBrightness)) : current.systemBrightness,
        githubRepoUrl: typeof data.githubRepoUrl === 'string' ? data.githubRepoUrl : '',
        desktopIconsVisible: data.desktopIconsVisible !== false,
        reduceMotion: data.reduceMotion === true,
    };
}
export const useOSStore = create<OSState>()(persist((set, get) => ({
    isLocked: true, showCredentials: false, isDarkMode: true, currentWallpaper: '/wallpapers/bloom-dark.jpg',
    maxZIndex: 20, isMobile: false, ...closedMenus, windows: initialWindows,
    activeAppOrder: [], focusedAppId: null, focusHistory: [], contextMenuPos: { x: 0, y: 0 },
    systemVolume: 65, systemBrightness: 100, isOnline: true, batteryLevel: null, isCharging: false, githubRepoUrl: '',
    viewport: { width: 1280, height: 720 }, desktopSnapshot: null, desktopIconsVisible: true,
    reduceMotion: false, setReduceMotion: reduceMotion => set({ reduceMotion }),
    resetDisplay: () => set({ systemBrightness: 100 }),
    setViewport: viewport => set(state => {
        if (state.viewport.width === viewport.width && state.viewport.height === viewport.height) return state;
        const windows = { ...state.windows };
        if (viewport.width >= 768) for (const app of appRegistry) {
            const win = windows[app.id];
            const rect = boundWindow({ ...win.position, ...win.size }, viewport);
            windows[app.id] = { ...win, position: { x: rect.x, y: rect.y }, size: { width: rect.width, height: rect.height } };
        }
        return { viewport, windows };
    }),
    setWindowGeometry: (id, rect) => set(state => {
        if (!isAppID(id)) return state;
        const bounded = boundWindow(rect, state.viewport);
        return { windows: { ...state.windows, [id]: { ...state.windows[id], position: { x: bounded.x, y: bounded.y }, size: { width: bounded.width, height: bounded.height }, snap: null, isMaximized: false } } };
    }),
    snapApp: (id, snap) => {
        if (!isAppID(id) || !get().windows[id].isOpen || get().isMobile) return;
        set(state => ({ windows: { ...state.windows, [id]: { ...state.windows[id], snap, isMaximized: false, isMinimized: false } } }));
        get().focusApp(id);
    },
    restoreApp: id => {
        if (!isAppID(id) || !get().windows[id].isOpen) return;
        set(state => ({ windows: { ...state.windows, [id]: { ...state.windows[id], snap: null, isMaximized: false, isMinimized: false } } }));
        get().focusApp(id);
    },
    resetLayout: () => set(state => ({ ...closedMenus, desktopSnapshot: null, windows: Object.fromEntries(appRegistry.map(app => {
        const rect = boundWindow({ ...app.position, ...app.size }, state.viewport.width >= 768 ? state.viewport : { width: 1280, height: 720 });
        return [app.id, { ...state.windows[app.id], position: { x: rect.x, y: rect.y }, size: { width: rect.width, height: rect.height }, isMaximized: false, snap: null }];
    })) as OSState['windows'] })),
    toggleDesktopIcons: () => set(state => ({ desktopIconsVisible: !state.desktopIconsVisible })),
    toggleDesktop: () => {
        const state = get();
        const visible = state.activeAppOrder.filter(id => !state.windows[id].isMinimized);
        if (visible.length) {
            state.showDesktop();
            set({ desktopSnapshot: { ids: visible, focus: state.focusedAppId } });
        } else if (state.desktopSnapshot) {
            const snapshot = state.desktopSnapshot;
            set(current => ({ desktopSnapshot: null, windows: Object.fromEntries(appRegistry.map(app => [app.id, { ...current.windows[app.id], isMinimized: snapshot.ids.includes(app.id) && current.windows[app.id].isOpen ? false : current.windows[app.id].isMinimized }])) as OSState['windows'] }));
            const focus = snapshot.focus && get().windows[snapshot.focus].isOpen ? snapshot.focus : snapshot.ids.find(id => get().windows[id].isOpen);
            if (focus) get().focusApp(focus);
        }
    },
    unlock: () => {
        set({ isLocked: false });
        if (get().activeAppOrder.length === 0) get().openApp('portfolio');
    },
    lock: () => set({ isLocked: true, showCredentials: false, ...closedMenus }),
    setCredentialsVisibility: showCredentials => set({ showCredentials }),
    setHardwareStatus: status => { if (Object.entries(status).some(([key, value]) => !Object.is(get()[key as keyof OSState], value))) set(status); },
    setSystemVolume: systemVolume => set({ systemVolume: Math.max(0, Math.min(100, systemVolume)) }),
    setSystemBrightness: systemBrightness => set({ systemBrightness: Math.max(20, Math.min(100, systemBrightness)) }),
    toggleTheme: () => set(state => ({ isDarkMode: !state.isDarkMode, currentWallpaper: state.isDarkMode ? '/wallpapers/bloom-light.jpg' : '/wallpapers/bloom-dark.jpg' })),
    setMobileMode: isMobile => { if (get().isMobile !== isMobile) set({ isMobile }); },
    toggleContextMenu: (isContextMenuOpen, contextMenuPos = { x: 0, y: 0 }) => set({ ...closedMenus, isContextMenuOpen, contextMenuPos }),
    setStartMenuOpen: isStartOpen => set({ ...closedMenus, isStartOpen }),
    setActionCenterOpen: isActionCenterOpen => set({ ...closedMenus, isActionCenterOpen }),
    closeMenus: () => set(closedMenus),
    launchUrl: input => {
        const address = resolveWebAddress(input, window.location.origin);
        if (get().isMobile && address.external) {
            window.open(address.url, '_blank', 'noopener,noreferrer');
            return 'external';
        }
        useAppSessionsStore.getState().navigate(address.url);
        get().openApp('browser');
        return 'embedded';
    },
    openRepository: input => {
        const repository = parseRepository(input);
        set({ githubRepoUrl: repository.url });
        get().openApp('githubViewer');
    },
    openNoteInNotepad: note => {
        useAppSessionsStore.getState().openNote(note);
        get().openApp('notepad');
    },
    updateAppTitle: (id, title) => {
        if (get().windows[id]?.title !== title) set(state => ({ windows: { ...state.windows, [id]: { ...state.windows[id], title } } }));
    },
    openApp: id => {
        if (!isAppID(id)) return;
        set(state => ({ ...closedMenus, desktopSnapshot: null, windows: { ...state.windows, [id]: { ...state.windows[id], isOpen: true, isMinimized: false } }, activeAppOrder: state.activeAppOrder.includes(id) ? state.activeAppOrder : [...state.activeAppOrder, id] }));
        get().focusApp(id);
    },
    focusApp: id => {
        const state = get();
        if (!state.windows[id]?.isOpen || (state.focusedAppId === id && !state.windows[id].isMinimized)) return;
        const nextZ = state.maxZIndex + 1;
        set({ maxZIndex: nextZ, focusedAppId: id, focusHistory: [...state.focusHistory.filter(app => app !== id), id], windows: { ...state.windows, [id]: { ...state.windows[id], isMinimized: false, zIndex: nextZ } } });
    },
    closeApp: id => set(state => {
        if (!state.windows[id]?.isOpen) return state;
        const windows = { ...state.windows, [id]: { ...state.windows[id], isOpen: false, isMinimized: false } };
        return { windows, activeAppOrder: state.activeAppOrder.filter(app => app !== id), focusedAppId: state.focusedAppId === id ? previousFocus(state, windows) : state.focusedAppId };
    }),
    minimizeApp: id => set(state => {
        if (!state.windows[id]?.isOpen || state.windows[id].isMinimized) return state;
        const windows = { ...state.windows, [id]: { ...state.windows[id], isMinimized: true } };
        return { windows, focusedAppId: state.focusedAppId === id ? previousFocus(state, windows) : state.focusedAppId };
    }),
    showDesktop: () => set(state => ({ windows: Object.fromEntries(appRegistry.map(app => [app.id, { ...state.windows[app.id], isMinimized: state.windows[app.id].isOpen }])) as OSState['windows'], focusedAppId: null, ...closedMenus })),
    maximizeApp: id => {
        if (!isAppID(id) || !get().windows[id].isOpen || get().isMobile) return;
        set(state => ({ windows: { ...state.windows, [id]: { ...state.windows[id], snap: null, isMaximized: !state.windows[id].isMaximized, isMinimized: false } } }));
        get().focusApp(id);
    },
    updateWindowPosition: (id, position) => {
        if (isAppID(id)) get().setWindowGeometry(id, { ...position, ...get().windows[id].size });
    },
}), {
    name: 'portfolio-os-v2', version: 1,
    storage: createJSONStorage(() => shellStorage(() => window.localStorage)),
    migrate: saved => saved as OSState,
    merge: (saved, current) => restoreOS(saved, current),
    partialize: state => ({ isDarkMode: state.isDarkMode, currentWallpaper: state.currentWallpaper, windows: state.windows,
        activeAppOrder: state.activeAppOrder, focusedAppId: state.focusedAppId, focusHistory: state.focusHistory,
        systemVolume: state.systemVolume, systemBrightness: state.systemBrightness, githubRepoUrl: state.githubRepoUrl, desktopIconsVisible: state.desktopIconsVisible, reduceMotion: state.reduceMotion }),
}));
