'use client';
import { useEffect } from 'react';
import { useOSStore } from '@/store/useOSStore';
import { focusAppEntry } from '@/lib/focus';
export function useOSFocus(ready: boolean) {
    const locked = useOSStore(state => state.isLocked);
    const focused = useOSStore(state => state.focusedAppId);
    const mobile = useOSStore(state => state.isMobile);
    useEffect(() => {
        if (!ready || locked) return;
        const frame = requestAnimationFrame(() => focusAppEntry(focused));
        return () => cancelAnimationFrame(frame);
    }, [ready, locked, focused, mobile]);
}
