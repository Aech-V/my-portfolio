'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { menuIndex } from '@/lib/menu-navigation';
import { restoreFocus } from '@/lib/focus';
import { useOSStore } from '@/store/useOSStore';

export interface MenuAction { label: string; action: () => void; disabled?: boolean; checked?: boolean; hint?: string; }
export function ActionMenu({ label, items, position, onClose, trigger, mobile = false, last = false }: { label: string; items: MenuAction[]; position: { x: number; y: number }; onClose: () => void; trigger?: HTMLElement | null; mobile?: boolean; last?: boolean }) {
    const dark = useOSStore(state => state.isDarkMode);
    const ref = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    useEffect(() => { closeRef.current = onClose; }, [onClose]);
    useEffect(() => {
        const previous = trigger ?? document.activeElement as HTMLElement | null;
        const panel = ref.current;
        const frame = requestAnimationFrame(() => {
            if (!panel) return;
            if (!mobile) {
                const rect = panel.getBoundingClientRect();
                panel.style.left = `${Math.max(8, Math.min(position.x, innerWidth - rect.width - 8))}px`;
                panel.style.top = `${Math.max(8, Math.min(position.y, innerHeight - rect.height - 8))}px`;
            }
            const enabled = [...panel.querySelectorAll<HTMLElement>('button:not(:disabled)')];
            (enabled[last ? enabled.length - 1 : 0] ?? panel).focus();
        });
        const outside = (event: PointerEvent) => { if (!panel?.contains(event.target as Node) && event.target !== trigger) closeRef.current(); };
        document.addEventListener('pointerdown', outside);
        const owner = trigger?.closest('[data-app-region]')?.getAttribute('data-app-region');
        const unsubscribe = useOSStore.subscribe(state => { if (state.isLocked || state.isStartOpen || state.isActionCenterOpen || (owner && (state.focusedAppId !== owner))) closeRef.current(); });
        return () => { unsubscribe(); cancelAnimationFrame(frame); document.removeEventListener('pointerdown', outside); if (panel?.contains(document.activeElement) || document.activeElement === document.body) restoreFocus(previous); };
    }, [position.x, position.y, trigger, mobile, last]);
    return createPortal(<div ref={ref} data-theme={dark ? 'dark' : 'light'} tabIndex={-1} role="menu" aria-label={label} style={mobile ? undefined : { left: position.x, top: position.y }} className={`os-theme os-panel action-menu fixed z-[10000] max-h-[calc(100dvh-16px)] overflow-y-auto border os-border p-2 text-sm shadow-2xl ${mobile ? 'inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] rounded-2xl' : 'w-60 rounded-lg'}`}
        onKeyDown={event => {
            const enabled = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
            const next = menuIndex(event.key, enabled.indexOf(document.activeElement as HTMLButtonElement), enabled.length);
            if (next !== null) { event.preventDefault(); enabled[next]?.focus(); }
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); restoreFocus(trigger ?? null); }
            if (event.key === 'Tab') { restoreFocus(trigger ?? null); onClose(); }
            if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && event.key !== ' ') enabled.find(button => button.textContent?.trim().toLowerCase().startsWith(event.key.toLowerCase()))?.focus();
        }}>
        {items.map(item => <button key={item.label} role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={item.checked} disabled={item.disabled} tabIndex={-1} title={item.hint} onClick={() => { restoreFocus(trigger ?? null); onClose(); item.action(); }} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left hover:bg-sky-500/20 disabled:opacity-40"><span>{item.label}</span>{item.checked !== undefined && <span aria-hidden="true">{item.checked ? '✓' : ''}</span>}</button>)}
        {mobile && <button role="menuitem" tabIndex={-1} onClick={onClose} className="mt-2 min-h-11 w-full rounded-lg bg-[var(--os-hover)]">Cancel</button>}
    </div>, document.body);
}
export default function MenuButton({ label, children, items, className = '' }: { label: string; children?: React.ReactNode; items: MenuAction[]; className?: string }) {
    const id = useId();
    const ref = useRef<HTMLButtonElement>(null);
    const [position, setPosition] = useState<{ x: number; y: number; trigger: HTMLButtonElement; last: boolean } | null>(null);
    const open = (last = false) => { const trigger = ref.current; const rect = trigger?.getBoundingClientRect(); if (rect && trigger) setPosition({ x: rect.left, y: rect.bottom + 4, trigger, last }); };
    return <><button ref={ref} id={id} aria-label={label} aria-haspopup="menu" aria-expanded={!!position} onClick={() => position ? setPosition(null) : open()} onKeyDown={event => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); open(event.key === 'ArrowUp'); } }} className={className}>{children ?? label}</button>
        {position && <ActionMenu label={label} items={items} position={position} trigger={position.trigger} last={position.last} onClose={() => setPosition(null)} />}</>;
}
