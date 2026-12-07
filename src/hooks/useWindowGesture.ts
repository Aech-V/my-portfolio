'use client';
import { useRef, useState } from 'react';
import { boundWindow, resizeWindow, type WindowRect } from '@/lib/window-geometry';
import { useOSStore, type AppID } from '@/store/useOSStore';

export function useWindowGesture(id: AppID, rect: WindowRect) {
    const [draft, setDraft] = useState<WindowRect | null>(null);
    const [snapPreview, setSnapPreview] = useState<'left' | 'right' | 'maximize' | null>(null);
    const gesture = useRef<{ startX: number; startY: number; rect: WindowRect; edge: string | null; latest: WindowRect | null; pointerId: number } | null>(null);
    const begin = (event: React.PointerEvent<HTMLElement>, edge: string | null = null) => {
        const state = useOSStore.getState();
        if (event.button !== 0 || state.isMobile || state.windows[id].isMaximized) return;
        event.preventDefault(); event.stopPropagation(); state.focusApp(id);
        const win = state.windows[id];
        const startRect = win.snap && !edge ? boundWindow({ ...win.size, x: event.clientX - win.size.width / 2, y: event.clientY - 18 }, state.viewport) : rect;
        gesture.current = { startX: event.clientX, startY: event.clientY, rect: startRect, edge, latest: null, pointerId: event.pointerId };
        event.currentTarget.setPointerCapture(event.pointerId);
    };
    const move = (event: React.PointerEvent<HTMLElement>) => {
        const current = gesture.current;
        if (!current || event.pointerId !== current.pointerId) return;
        const delta = { x: event.clientX - current.startX, y: event.clientY - current.startY };
        if (!current.latest && Math.abs(delta.x) + Math.abs(delta.y) < 4) return;
        const { viewport } = useOSStore.getState();
        current.latest = current.edge ? resizeWindow(current.rect, current.edge, delta, viewport)
            : boundWindow({ ...current.rect, x: current.rect.x + delta.x, y: current.rect.y + delta.y }, viewport);
        setDraft(current.latest);
        if (!current.edge) setSnapPreview(event.clientY <= 8 ? 'maximize' : event.clientX <= 18 ? 'left' : event.clientX >= viewport.width - 18 ? 'right' : null);
    };
    const cancel = () => { gesture.current = null; setDraft(null); setSnapPreview(null); };
    const finish = (event: React.PointerEvent<HTMLElement>) => {
        const current = gesture.current;
        if (!current || current.pointerId !== event.pointerId) return;
        const state = useOSStore.getState();
        if (current.latest) {
            state.setWindowGeometry(id, current.latest);
            if (!current.edge) {
                if (event.clientY <= 8) state.maximizeApp(id);
                else if (event.clientX <= 18) state.snapApp(id, 'left');
                else if (event.clientX >= state.viewport.width - 18) state.snapApp(id, 'right');
            }
        }
        cancel();
    };
    return { draft, snapPreview, begin, pointerEvents: { onPointerMove: move, onPointerUp: finish, onPointerCancel: cancel, onLostPointerCapture: cancel } };
}
