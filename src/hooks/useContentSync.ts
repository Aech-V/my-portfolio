'use client';
import { useEffect } from 'react';
import { useContentStore } from '@/store/useContentStore';

export function useContentSync() {
    const refresh = useContentStore(state => state.refresh);
    useEffect(() => {
        const onRevision = (event: StorageEvent) => {
            if (event.key === 'portfolio-content-revision') void refresh('projects', 'notes', 'folders');
        };
        window.addEventListener('storage', onRevision);
        return () => window.removeEventListener('storage', onRevision);
    }, [refresh]);
}
