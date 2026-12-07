'use client';
import { MoreVertical } from 'lucide-react';
export default function FileCard({ name, kind, icon, grid, selected, mobile, onSelect, onOpen, onActions }: { name: string; kind: string; icon: React.ReactNode; grid: boolean; selected: boolean; mobile: boolean; onSelect: () => void; onOpen: () => void; onActions: (event: React.MouseEvent | React.KeyboardEvent) => void }) {
    return <div data-file-item className={`relative min-w-0 rounded-xl border ${selected ? 'border-sky-400 bg-sky-500/15' : 'os-border bg-[var(--os-hover)]'}`}>
        <button aria-label={`${name}, ${kind}`} aria-pressed={mobile ? undefined : selected} title={mobile ? `Open ${name}` : 'Enter opens. Space selects. Shift+F10 opens actions.'} onClick={() => mobile ? onOpen() : onSelect()} onDoubleClick={onOpen} onContextMenu={onActions} onKeyDown={event => {
            if (event.key === 'Enter') { event.preventDefault(); onOpen(); }
            if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) { event.preventDefault(); onActions(event); }
        }} className={`flex w-full min-w-0 items-center gap-3 rounded-xl p-3 text-left ${grid ? 'h-36 flex-col justify-center text-center' : 'min-h-20 pr-14'}`}>
            {icon}<span className="block min-w-0 max-w-full"><span className="block truncate text-sm font-medium">{name}</span><span className="block text-xs os-muted">{kind}</span></span>
        </button>
        <button aria-label={`Actions for ${name}`} aria-haspopup="menu" onClick={event => { event.stopPropagation(); onActions(event); }} className={`absolute right-1 flex h-11 w-11 items-center justify-center rounded-lg hover:bg-[var(--os-hover)] ${grid ? 'top-1' : 'top-1/2 -translate-y-1/2'}`}><MoreVertical aria-hidden="true" className="h-4 w-4" /></button>
    </div>;
}
