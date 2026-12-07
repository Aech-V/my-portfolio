'use client';
import { useShallow } from 'zustand/react/shallow';
import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
import { useAppSessionsStore } from '@/store/useAppSessionsStore';
import { useContentSync } from '@/hooks/useContentSync';
import { useClientReady } from '@/hooks/useClientReady';
import { useShellShortcuts } from '@/hooks/useShellShortcuts';
import { useOSFocus } from '@/hooks/useOSFocus';
import { appRegistry } from '@/lib/app-registry';
import { AppRenderer } from '@/components/os/AppRenderer';
import { AppIcon } from '@/components/os/AppIcon';
import MobileEnvironment from '@/components/os/MobileEnvironment';
import LockScreen from '@/components/os/LockScreen';
import Taskbar from '@/components/os/Taskbar';
import Window from '@/components/os/Window';
import StartMenu from '@/components/os/StartMenu';
import ContextMenu from '@/components/os/ContextMenu';
import ActionCenter from '@/components/os/ActionCenter';
import Wallpaper from './Wallpaper';
interface BatteryManager extends EventTarget { level: number; charging: boolean; }
export default function Home() {
    useContentSync();
    useShellShortcuts();
    const ready = useClientReady();
    const { isLocked, isMobile, windows, desktopIconsVisible, setViewport, setMobileMode, openApp, toggleContextMenu, currentWallpaper, systemBrightness, setHardwareStatus } = useOSStore(useShallow(state => ({ isLocked: state.isLocked, isMobile: state.isMobile, windows: state.windows, desktopIconsVisible: state.desktopIconsVisible, setViewport: state.setViewport, setMobileMode: state.setMobileMode, openApp: state.openApp, toggleContextMenu: state.toggleContextMenu, currentWallpaper: state.currentWallpaper, systemBrightness: state.systemBrightness, setHardwareStatus: state.setHardwareStatus })));
    const hydrate = useAppSessionsStore(state => state.hydrate);
    const sessionsReady = useAppSessionsStore(state => state.isHydrated);
    useOSFocus(ready && sessionsReady);
    useEffect(() => {
        hydrate();
        const checkViewport = () => { setMobileMode(window.innerWidth < 768); setViewport({ width: window.innerWidth, height: window.innerHeight }); };
        const updateOnline = () => setHardwareStatus({ isOnline: navigator.onLine });
        checkViewport(); updateOnline();
        window.addEventListener('resize', checkViewport);
        window.addEventListener('online', updateOnline); window.addEventListener('offline', updateOnline);
        let disposed = false;
        let battery: BatteryManager | undefined;
        const updateBattery = () => { if (battery) setHardwareStatus({ batteryLevel: Math.round(battery.level * 100), isCharging: battery.charging }); };
        const batteryNavigator = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
        void batteryNavigator.getBattery?.().then(result => {
            if (disposed) return;
            battery = result; updateBattery();
            battery.addEventListener('levelchange', updateBattery); battery.addEventListener('chargingchange', updateBattery);
        }).catch(() => setHardwareStatus({ batteryLevel: null }));
        return () => {
            disposed = true;
            window.removeEventListener('resize', checkViewport); window.removeEventListener('online', updateOnline); window.removeEventListener('offline', updateOnline);
            battery?.removeEventListener('levelchange', updateBattery); battery?.removeEventListener('chargingchange', updateBattery);
        };
    }, [hydrate, setMobileMode, setViewport, setHardwareStatus]);
    const handleContextMenu = (event: React.MouseEvent) => {
        if (isMobile || (event.target as HTMLElement).closest('[data-os-window]')) return;
        event.preventDefault();
        if (event.clientY > window.innerHeight - 48) return;
        toggleContextMenu(true, { x: Math.max(0, Math.min(event.clientX, window.innerWidth - 234)), y: Math.max(0, Math.min(event.clientY, window.innerHeight - 198)) });
    };
    if (!ready || !sessionsReady) return <main className="h-dvh bg-[#0a0a0a]" />;
    return (
        <main onContextMenu={handleContextMenu} onKeyDown={event => { if (!isLocked && !isMobile && !(event.target as HTMLElement).closest('[data-os-window]') && (event.key==='ContextMenu' || (event.shiftKey && event.key==='F10'))) { event.preventDefault(); toggleContextMenu(true,{x:24,y:24}); } }} style={{ filter: `brightness(${systemBrightness}%)` }} className="relative h-dvh w-screen overflow-hidden bg-black transition-[filter] duration-300 ease-in-out">
            {!isLocked && <Wallpaper path={currentWallpaper} />}
            <a href="/portfolio" className="skip-link">Read the portfolio overview</a>
            <LockScreen />
            {!isLocked && (isMobile ? <div className="absolute inset-0 z-10"><MobileEnvironment /></div> :
                <div className="absolute inset-0 flex flex-col pb-12 z-10">
                    <div className="relative flex-1 overflow-hidden p-4 flex gap-4 items-start">
                        {appRegistry.filter(app => app.desktop && desktopIconsVisible).map(app => <button key={app.id} onClick={() => openApp(app.id)} className="flex flex-col items-center p-2 rounded-lg border border-transparent hover:bg-white/10 hover:border-white/10 w-20 text-center text-xs gap-1 group transition-all">
                            <div className={`w-10 h-10 ${app.background} rounded flex items-center justify-center shadow group-hover:scale-105 transition-transform`}><AppIcon id={app.id} className="h-5 w-5 text-white" /></div>
                            <span className="truncate w-full drop-shadow text-white/90">{app.name}</span>
                        </button>)}
                        <AnimatePresence>{appRegistry.filter(app => windows[app.id].isOpen).map(app => <Window key={app.id} id={app.id}><AppRenderer id={app.id} /></Window>)}</AnimatePresence>
                        <StartMenu /><ContextMenu /><ActionCenter />
                    </div>
                    <Taskbar />
                </div>)}
        </main>
    );
}
