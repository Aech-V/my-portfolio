'use client';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { restoreFocus } from '@/lib/focus';
import { containDialogTab } from '@/lib/dialog-focus';
import { useOSStore } from '@/store/useOSStore';
export default function Modal({ title, children, onClose, className = '' }: { title: string; children: React.ReactNode; onClose: () => void; className?: string }) {
    const dark = useOSStore(state => state.isDarkMode);
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const previous = document.activeElement as HTMLElement | null;
        const dialog = ref.current;
        dialog?.showModal();
        dialog?.querySelector<HTMLElement>('[data-dialog-entry], input:not(:disabled), button:not(:disabled)')?.focus();
        return () => { dialog?.close(); restoreFocus(previous); };
    }, []);
    return createPortal(<dialog ref={ref} data-theme={dark ? 'dark' : 'light'} aria-label={title} aria-modal="true" tabIndex={-1} onKeyDown={containDialogTab} onCancel={event => { event.preventDefault(); onClose(); }} className={`os-theme os-panel m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border os-border p-0 shadow-2xl backdrop:bg-black/70 ${className}`}>{children}</dialog>, document.body);
}
