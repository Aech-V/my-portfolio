'use client';

import { useRef, useEffect } from 'react';
import { useOSStore } from '@/store/useOSStore';
import { RefreshCw, Monitor, LayoutGrid, Check } from 'lucide-react';

export default function ContextMenu() {
    const menuRef = useRef<HTMLDivElement | null>(null);
    const { isContextMenuOpen, contextMenuPos, toggleContextMenu, toggleTheme, isDarkMode } = useOSStore();

    useEffect(() => {
        const handleClose = () => {
            if (isContextMenuOpen) toggleContextMenu(false);
        };
        window.addEventListener('click', handleClose);
        return () => window.removeEventListener('click', handleClose);
    }, [isContextMenuOpen, toggleContextMenu]);

    if (!isContextMenuOpen) return null;

    return (
        <div
            ref={menuRef}
            style={{
                top: `${contextMenuPos.y}px`,
                left: `${contextMenuPos.x}px`,
            }}
            className="absolute z-999 w-56 rounded-lg win11-glass-dark border border-white/10 p-1.5 shadow-2xl text-xs text-white/90 select-none animate-in fade-in zoom-in-95 duration-100"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-white/5 cursor-default group transition-colors">
                <div className="flex items-center gap-2.5">
                    <LayoutGrid className="h-3.5 w-3.5 text-white/60" />
                    <span>View</span>
                </div>
                <span className="text-[10px] text-white/40">▶</span>
            </div>

            <div
                onClick={() => window.location.reload()}
                className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/5 cursor-default transition-colors"
            >
                <RefreshCw className="h-3.5 w-3.5 text-white/60" />
                <span>Refresh</span>
            </div>

            <div className="h-px bg-white/10 my-1" />

            <div
                onClick={() => {
                    toggleTheme();
                    toggleContextMenu(false);
                }}
                className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-white/5 cursor-default transition-colors"
            >
                <div className="flex items-center gap-2.5">
                    <Monitor className="h-3.5 w-3.5 text-white/60" />
                    <span>Dark Mode</span>
                </div>
                {isDarkMode && <Check className="h-3.5 w-3.5 text-sky-400" />}
            </div>
        </div>
    );
}