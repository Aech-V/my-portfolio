'use client';

import { useEffect, useRef, useState } from 'react';
import { restoreFocus } from '@/lib/focus';
import { containDialogTab } from '@/lib/dialog-focus';

interface FileNameDialogProps {
    title: string;
    initialValue: string;
    maxLength: number;
    error?: string;
    onSubmit: (name: string) => boolean;
    onCancel: () => void;
}

export default function FileNameDialog({ title, initialValue, maxLength, error, onSubmit, onCancel }: FileNameDialogProps) {
    const [name, setName] = useState(initialValue);
    const [hasError, setHasError] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        const previousFocus = document.activeElement as HTMLElement | null;
        dialog?.showModal();
        inputRef.current?.select();
        return () => { dialog?.close(); restoreFocus(previousFocus); };
    }, []);

    return (
        <dialog ref={dialogRef} aria-modal="true" aria-labelledby="file-name-dialog-title" tabIndex={-1} onKeyDown={containDialogTab} onCancel={event => { event.preventDefault(); onCancel(); }}
            className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-sm overflow-y-auto rounded-xl border os-border os-panel p-5 os-text shadow-2xl backdrop:bg-black/60">
            <form onSubmit={event => { event.preventDefault(); if (onSubmit(name)) onCancel(); else setHasError(true); }} className="flex flex-col gap-4">
                <h2 id="file-name-dialog-title" className="text-base font-semibold">{title}</h2>
                <label className="flex flex-col gap-2 text-sm">
                    File name
                    <input ref={inputRef} autoFocus required maxLength={maxLength} value={name} onChange={event => setName(event.target.value)}
                        className="rounded border os-border os-field px-3 py-2 os-text outline-none focus:border-sky-400" />
                </label>
                {hasError && <p role="alert" className="text-sm text-red-300">{error ?? 'Could not save. Your existing files have not been changed.'}</p>}
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onCancel} className="rounded px-4 py-2 hover:bg-[var(--os-hover)]">Cancel</button>
                    <button type="submit" disabled={!name.trim()} className="rounded bg-sky-700 text-white px-4 py-2 hover:bg-sky-800 disabled:opacity-40">Save</button>
                </div>
            </form>
        </dialog>
    );
}
