'use client';
import { useShallow } from 'zustand/react/shallow';
import { useState } from 'react';
import MenuButton from './ActionMenu';
import { motion } from 'framer-motion';
import { useOSStore, type AppID } from '@/store/useOSStore';
import { useWindowGesture } from '@/hooks/useWindowGesture';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { boundWindow, snapRect, workArea, resizeWindow } from '@/lib/window-geometry';
import { Minus, Square, X, Columns2 } from 'lucide-react';

const resizeEdges = [
    { edge: 'n', label: 'top edge', style: 'top-0 left-2 right-2 h-1 cursor-ns-resize' },
    { edge: 's', label: 'bottom edge', style: 'bottom-0 left-2 right-2 h-1 cursor-ns-resize' },
    { edge: 'e', label: 'right edge', style: 'right-0 top-2 bottom-2 w-1 cursor-ew-resize' },
    { edge: 'w', label: 'left edge', style: 'left-0 top-2 bottom-2 w-1 cursor-ew-resize' },
    { edge: 'se', label: 'bottom-right corner', style: 'bottom-0 right-0 h-3 w-3 cursor-nwse-resize' },
    { edge: 'sw', label: 'bottom-left corner', style: 'bottom-0 left-0 h-3 w-3 cursor-nesw-resize' },
    { edge: 'ne', label: 'top-right corner', style: 'top-0 right-0 h-3 w-3 cursor-nesw-resize' },
    { edge: 'nw', label: 'top-left corner', style: 'top-0 left-0 h-3 w-3 cursor-nwse-resize' },
];
export default function Window({ id, children }: { id: AppID; children: React.ReactNode }) {
    const reduceMotion = useMotionPreference();
    const { app, focusedAppId, viewport, closeApp, minimizeApp, maximizeApp, restoreApp, snapApp, focusApp, setWindowGeometry } = useOSStore(useShallow(state => ({ app: state.windows[id], focusedAppId: state.focusedAppId, viewport: state.viewport, closeApp: state.closeApp, minimizeApp: state.minimizeApp, maximizeApp: state.maximizeApp, restoreApp: state.restoreApp, snapApp: state.snapApp, focusApp: state.focusApp, setWindowGeometry: state.setWindowGeometry })));
    const area = workArea(viewport);
    const rect = app.isMaximized ? { x: 0, y: 0, ...area } : app.snap ? snapRect(app.snap, viewport) : boundWindow({ ...app.position, ...app.size }, viewport);
    const gesture = useWindowGesture(id, rect);
    const [hidden, setHidden] = useState(app.isMinimized);
    const displayed = gesture.draft ?? rect;
    const focused = focusedAppId === id;
    const normal = !app.isMaximized && !app.snap;
    const titleAction = (event: React.MouseEvent) => {
        if (!(event.target as HTMLElement).closest('button')) maximizeApp(id);
    };
    return <>
        {gesture.snapPreview && <div aria-hidden="true" className="pointer-events-none fixed top-0 bottom-12 z-9997 rounded-lg border-2 border-sky-400/60 bg-sky-400/10" style={{ left: gesture.snapPreview === 'right' ? '50%' : 0, width: gesture.snapPreview === 'maximize' ? '100%' : '50%' }} />}
        <motion.div initial={{ scale: 0.94, opacity: 0 }}
            animate={{ x: displayed.x, y: displayed.y, width: displayed.width, height: displayed.height, scale: app.isMinimized ? 0.96 : 1, opacity: app.isMinimized ? 0 : 1 }}
            exit={{ scale: 0.94, opacity: 0 }} transition={{ duration: gesture.draft || reduceMotion ? 0 : 0.18, ease: [0.25, 1, 0.5, 1] }}
            onAnimationComplete={() => setHidden(app.isMinimized)}
            data-os-window data-window-id={id} data-app-region={id} data-active-window={focused} tabIndex={-1} role="region" aria-label={app.title} aria-hidden={app.isMinimized || !app.isOpen} inert={app.isMinimized || !app.isOpen}
            onPointerDown={() => focusApp(id)} onFocusCapture={() => focusApp(id)}
            style={{ display: app.isMinimized && hidden ? 'none' : 'flex', position: 'absolute', top: 0, left: 0, zIndex: app.zIndex, pointerEvents: app.isMinimized || !app.isOpen ? 'none' : 'auto' }}
            className={`flex flex-col overflow-hidden border select-none ${normal ? 'rounded-lg' : 'rounded-none'} ${focused ? 'win11-glass-dark shadow-2xl os-border' : 'win11-glass-dark backdrop-blur-2xl os-border shadow-lg'}`}>
            <div data-window-titlebar role="group" tabIndex={0} aria-label={`Move ${app.title}`} title="Drag to move. Double-click to maximize. Arrow keys move the window."
                onDoubleClick={titleAction}
                onPointerDown={event => { if (!(event.target as HTMLElement).closest('button')) gesture.begin(event); }} {...gesture.pointerEvents}
                onKeyDown={event => {
                    if (event.target !== event.currentTarget || event.ctrlKey || event.altKey || event.metaKey) return;
                    const delta = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key];
                    if (delta && normal) { event.preventDefault(); setWindowGeometry(id, { ...rect, x: rect.x + delta[0], y: rect.y + delta[1] }); }
                    if (event.key === 'Enter') { event.preventDefault(); maximizeApp(id); }
                }}
                className={`relative flex h-9 shrink-0 items-center justify-between pl-3 pr-0 os-text ${focused ? 'bg-[var(--os-hover)]' : ''} ${!app.isMaximized ? 'cursor-grab active:cursor-grabbing' : ''}`} style={{ touchAction: 'none' }}>
                <span className="pointer-events-none min-w-0 truncate pr-2 text-xs font-medium">{app.title}</span>
                <div className="flex h-full shrink-0 items-center">
                    <MenuButton label={'Window layout for '+app.title} className="flex h-9 w-9 items-center justify-center hover:bg-[var(--os-hover)]" items={[{label:'Snap left',action:()=>snapApp(id,'left')},{label:'Snap right',action:()=>snapApp(id,'right')},{label:'Maximize',action:()=>{if(!app.isMaximized)maximizeApp(id);}},{label:'Restore size',action:()=>restoreApp(id)}]}><Columns2 className="h-3.5 w-3.5" /></MenuButton>
                    <button aria-label={`Minimize ${app.title}`} onClick={() => minimizeApp(id)} className="flex h-9 w-11 items-center justify-center hover:bg-[var(--os-hover)]"><Minus className="h-3.5 w-3.5" /></button>
                    <button aria-label={`${app.isMaximized ? 'Restore' : 'Maximize'} ${app.title}`} onClick={() => maximizeApp(id)} className="flex h-9 w-11 items-center justify-center hover:bg-[var(--os-hover)]"><Square className="h-3 w-3" /></button>
                    <button aria-label={`Close ${app.title}`} onClick={() => closeApp(id)} className="flex h-9 w-11 items-center justify-center hover:bg-red-600"><X className="h-3.5 w-3.5" /></button>
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden text-sm os-text">{children}</div>
            {normal && resizeEdges.map(({ edge, label, style }) => <button key={edge} aria-label={`Resize ${app.title} ${label}`} title="Drag to resize, or focus and use arrow keys." className={`window-resize-handle absolute z-40 border-0 bg-transparent focus-visible:bg-sky-400/50 ${style}`} style={{ touchAction: 'none' }}
                onPointerDown={event => gesture.begin(event, edge)} {...gesture.pointerEvents}
                onKeyDown={event => { if (event.ctrlKey || event.altKey || event.metaKey) return; const delta = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key]; if (delta) { event.preventDefault(); setWindowGeometry(id, resizeWindow(rect, edge, { x: delta[0], y: delta[1] }, viewport)); } }} />)}
        </motion.div>
    </>;
}
