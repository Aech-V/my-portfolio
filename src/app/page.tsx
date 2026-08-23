'use client';

import { useEffect, useState } from 'react';
import { useOSStore } from '@/store/useOSStore';
import MobileEnvironment from '@/components/os/MobileEnvironment';
import LockScreen from '@/components/os/LockScreen';
import Taskbar from '@/components/os/Taskbar';
import Window from '@/components/os/Window';
import Notepad from '@/components/apps/Notepad';
import Browser from '@/components/apps/Browser';
import StartMenu from '@/components/os/StartMenu';
import ContextMenu from '@/components/os/ContextMenu';
import FileExplorer from '@/components/apps/FileExplorer';
import ActionCenter from '@/components/os/ActionCenter';
import GithubViewer from '@/components/apps/GithubViewer';
import { Notebook, Globe, Folder } from 'lucide-react';


export default function Home() {
  const [isMounted, setIsMounted] = useState(false);
  const { isLocked, isMobile, setMobileMode, openApp, windows, toggleContextMenu, currentWallpaper, systemBrightness, setHardwareStatus } = useOSStore();

  useEffect(() => {
    setIsMounted(true);

    const checkViewport = () => {
      setMobileMode(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);

    setHardwareStatus({ isOnline: navigator.onLine });
    const handleOnline = () => setHardwareStatus({ isOnline: true });
    const handleOffline = () => setHardwareStatus({ isOnline: false });
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setHardwareStatus({
          batteryLevel: Math.round(battery.level * 100),
          isCharging: battery.charging
        });
        battery.addEventListener('levelchange', () => setHardwareStatus({ batteryLevel: Math.round(battery.level * 100) }));
        battery.addEventListener('chargingchange', () => setHardwareStatus({ isCharging: battery.charging }));
      });
    }

    return () => {
      window.removeEventListener('resize', checkViewport);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setMobileMode, setHardwareStatus]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (e.clientY > window.innerHeight - 48) return;
    const menuWidth = 224;
    const menuHeight = 140;
    const x = e.clientX + menuWidth > window.innerWidth ? window.innerWidth - menuWidth - 10 : e.clientX;
    const y = e.clientY + menuHeight > window.innerHeight - 48 ? window.innerHeight - 48 - menuHeight - 10 : e.clientY;
    toggleContextMenu(true, { x, y });
  };

  return (
    <main
      onContextMenu={handleContextMenu}
      style={{
        backgroundImage: `url(${currentWallpaper})`,
        filter: `brightness(${systemBrightness}%)`
      }}
      className="relative h-screen w-screen overflow-hidden bg-cover bg-center bg-no-repeat transition-all duration-700 ease-in-out"
    >
      <LockScreen />

      {!isLocked && (
        <>
          {isMobile ? (
            /* --- ANDROID UI BRANCH --- */
            <div className="absolute inset-0 w-full h-full z-10">
              <MobileEnvironment />
            </div>
          ) : (
            /* --- WINDOWS 11 UI BRANCH --- */
            <div className="absolute inset-0 w-full h-full flex flex-col justify-between pb-12 z-10">
              <div className="relative flex-1 w-full h-full overflow-hidden p-4 flex gap-4 items-start content-start flex-wrap">
                <button
                  onClick={() => openApp('explorer')}
                  className="flex flex-col items-center justify-center p-2 rounded-lg border border-transparent hover:bg-white/10 hover:border-white/10 w-20 text-center text-xs gap-1 group transition-all"
                >
                  <div className="w-10 h-10 bg-yellow-500 rounded flex items-center justify-center text-lg shadow group-hover:scale-105 transition-transform">
                    <Folder className="h-5 w-5 text-white fill-white/20" />
                  </div>
                  <span className="truncate w-full drop-shadow text-white/90">File Explorer</span>
                </button>
                <button
                  onClick={() => openApp('notepad')}
                  className="flex flex-col items-center justify-center p-2 rounded-lg border border-transparent hover:bg-white/10 hover:border-white/10 w-20 text-center text-xs gap-1 group transition-all"
                >
                  <div className="w-10 h-10 bg-sky-500 rounded flex items-center justify-center shadow group-hover:scale-105 transition-transform">
                    <Notebook className="h-5 w-5 text-white" />
                  </div>
                  <span className="truncate w-full drop-shadow text-white/90">Notepad</span>
                </button>
                <button
                  onClick={() => openApp('browser')}
                  className="flex flex-col items-center justify-center p-2 rounded-lg border border-transparent hover:bg-white/10 hover:border-white/10 w-20 text-center text-xs gap-1 group transition-all"
                >
                  <div className="w-10 h-10 bg-blue-500 rounded flex items-center justify-center shadow group-hover:scale-105 transition-transform">
                    <Globe className="h-5 w-5 text-white" />
                  </div>
                  <span className="truncate w-full drop-shadow text-white/90">Browser</span>
                </button>

                <Window id="notepad"><Notepad /></Window>
                <Window id="explorer"><FileExplorer /></Window>
                <Window id="browser"><Browser /></Window>
                <Window id="githubViewer"><GithubViewer /></Window>

                <StartMenu />
                <ContextMenu />
                <ActionCenter />
              </div>
              <Taskbar />
            </div>
          )}
        </>
      )}
    </main>
  );
}