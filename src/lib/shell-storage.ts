import type { StateStorage } from 'zustand/middleware';

// Window layout/preferences are best effort. A blocked/quota-limited browser
// must not throw from an OS action and crash an editor with an in-memory draft.
// App sessions and explicitly saved files expose their own durability errors.
export function shellStorage(getStorage: () => Storage): StateStorage {
    const written = new Map<string, string>();
    return {
        getItem: key => { try { const value = getStorage().getItem(key); if (value !== null) written.set(key, value); else written.delete(key); return value; } catch { return null; } },
        setItem: (key, value) => { try { const storage = getStorage(); if (written.get(key) === value && storage.getItem(key) === value) return; storage.setItem(key, value); written.set(key, value); } catch { /* Keep the current shell running; retry failed writes. */ } },
        removeItem: key => { try { getStorage().removeItem(key); written.delete(key); } catch { /* No destructive fallback. */ } },
    };
}
