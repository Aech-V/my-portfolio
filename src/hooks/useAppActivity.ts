'use client';
import { useSyncExternalStore } from 'react';
import { useOSStore } from '@/store/useOSStore';
import type { AppID } from '@/lib/app-registry';
function subscribe(callback: () => void) { document.addEventListener('visibilitychange', callback); return () => document.removeEventListener('visibilitychange', callback); }
const visible = () => document.visibilityState === 'visible';
const serverVisible = () => false;
export function usePageVisibility() { return useSyncExternalStore(subscribe, visible, serverVisible); }
export function useAppActivity(id: AppID) {
    const shown = useOSStore(state => !state.isLocked && state.windows[id].isOpen && !state.windows[id].isMinimized && (!state.isMobile || state.focusedAppId === id));
    return usePageVisibility() && shown;
}
