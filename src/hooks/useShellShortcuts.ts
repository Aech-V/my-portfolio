'use client';
import { useEffect } from 'react';
import { useOSStore } from '@/store/useOSStore';
import { shellCommand } from '@/lib/shell-shortcuts';
export function useShellShortcuts() {
    useEffect(() => {
        const handle = (event: KeyboardEvent) => {
            const state = useOSStore.getState();
            if (event.defaultPrevented || state.isLocked || state.isMobile) return;
            const command = shellCommand(event);
            if (!command || (event.target as HTMLElement)?.closest?.('dialog,[role="dialog"]')) return;
            if (command !== 'search' && (event.target as HTMLElement)?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
            event.preventDefault();
            if (command === 'search') { state.setStartMenuOpen(true); return; }
            if (command === 'desktop') { state.toggleDesktop(); return; }
            const id = state.focusedAppId;
            if (!id) return;
            if (command === 'left' || command === 'right') state.snapApp(id, command);
            if (command === 'maximize') state.maximizeApp(id);
            if (command === 'restore') state.restoreApp(id);
            if (command === 'close') state.closeApp(id);
        };
        document.addEventListener('keydown', handle);
        return () => document.removeEventListener('keydown', handle);
    }, []);
}
