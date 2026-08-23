'use client';

import { useRef } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { useOSStore, AppID } from '@/store/useOSStore';
import { Minus, Square, X } from 'lucide-react';

interface WindowProps {
    id: AppID;
    children: React.ReactNode;
}

export default function Window({ id, children }: WindowProps) {
    const constraintsRef = useRef<HTMLDivElement | null>(null);
    const dragControls = useDragControls();

    const {
        windows,
        activeAppOrder,
        isMobile,
        closeApp,
        minimizeApp,
        maximizeApp,
        focusApp,
        updateWindowPosition
    } = useOSStore();

    const appState = windows[id];
    if (!appState) return null;
    if (!appState.isOpen) return null;

    const isFocused = activeAppOrder[activeAppOrder.length - 1] === id;

    return (
        <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{
                x: appState.isMaximized || isMobile ? 0 : appState.position.x,
                y: appState.isMaximized || isMobile ? 0 : appState.position.y,
                width: appState.isMaximized || isMobile ? '100%' : appState.size.width,
                height: appState.isMaximized || isMobile ? 'calc(100vh - 48px)' : appState.size.height,
                scale: 1,
                opacity: 1,
            }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
            onMouseDown={() => focusApp(id)}
            style={{
                display: appState.isMinimized ? 'none' : 'flex',
                position: 'absolute',
                top: appState.isMaximized || isMobile ? 0 : undefined,
                left: appState.isMaximized || isMobile ? 0 : undefined,
                zIndex: appState.zIndex,
                touchAction: isMobile ? 'manipulation' : 'auto',
            }}
            drag={!appState.isMaximized && !isMobile}
            dragMomentum={false}
            dragControls={dragControls}
            dragListener={false}
            dragElastic={0}
            onDragEnd={(_, info) => {
                updateWindowPosition(id, {
                    x: appState.position.x + info.offset.x,
                    y: appState.position.y + info.offset.y
                });
            }}
            className={`absolute flex flex-col overflow-hidden transition-shadow duration-200 select-none ${appState.isMaximized || isMobile ? 'rounded-none border-none bg-[#1e1e1e] shadow-2xl' : 'rounded-lg border border-white/10'} ${isFocused
                    ? 'win11-glass-dark shadow-2xl border-white/15'
                    : 'bg-[#1c1c1cc2] backdrop-blur-2xl shadow-lg border-white/5'
                }`}
        >
            <div
                onPointerDown={(e) => {
                    if (!appState.isMaximized && !isMobile) {
                        dragControls.start(e);
                    }
                }}
                style={{ touchAction: isMobile ? 'manipulation' : 'none' }}
                className={`flex items-center justify-between h-9 pl-3.5 pr-1 select-none w-full ${appState.isMaximized || isMobile ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    } ${isFocused ? 'bg-white/5' : 'bg-transparent'}`}
            >
                <div className="flex items-center gap-2 pointer-events-none text-xs font-medium text-white/80">
                    <span className="capitalize">{appState.title}</span>
                </div>

                <div className="flex items-center h-full">
                    <button
                        onClick={() => minimizeApp(id)}
                        className="flex items-center justify-center w-11 h-9 hover:bg-white/10 text-white/80 transition-colors"
                    >
                        <Minus className="h-3.5 w-3.5" />
                    </button>

                    <button
                        onClick={() => maximizeApp(id)}
                        disabled={isMobile}
                        className="flex items-center justify-center w-11 h-9 hover:bg-white/10 text-white/80 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                        <Square className="h-3 w-3" />
                    </button>

                    <button
                        onClick={() => closeApp(id)}
                        className="flex items-center justify-center w-11 h-9 hover:bg-red-600 hover:text-white text-white/80 transition-colors"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            <div
                className="flex-1 w-full h-full text-sm text-white/90"
                style={{ overflow: 'hidden', touchAction: 'auto', WebkitOverflowScrolling: 'touch' }}
            >
                {children}
            </div>
        </motion.div>
    );
}