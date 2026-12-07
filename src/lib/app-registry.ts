import { profileName } from './portfolio-profile';
export const appRegistry = [
    { id: 'portfolio', name: 'Portfolio', mobileName: 'Portfolio', title: `Portfolio — ${profileName}`, color: 'text-cyan-400', background: 'bg-cyan-600', desktop: true, size: { width: 820, height: 620 }, position: { x: 110, y: 40 } },
    { id: 'explorer', name: 'File Explorer', mobileName: 'Files', title: 'File Explorer', color: 'text-yellow-500', background: 'bg-yellow-500', desktop: true, size: { width: 800, height: 500 }, position: { x: 100, y: 50 } },
    { id: 'browser', name: 'Browser', mobileName: 'Browser', title: 'Web Browser', color: 'text-blue-400', background: 'bg-blue-500', desktop: true, size: { width: 900, height: 600 }, position: { x: 120, y: 80 } },
    { id: 'githubViewer', name: 'GitHub Viewer', mobileName: 'GitHub', title: 'Git Repository Viewer', color: 'text-current', background: 'bg-gray-700', desktop: false, size: { width: 850, height: 550 }, position: { x: 160, y: 100 } },
    { id: 'notepad', name: 'Notepad', mobileName: 'Notes', title: 'Untitled - Notepad', color: 'text-sky-400', background: 'bg-sky-500', desktop: true, size: { width: 600, height: 450 }, position: { x: 150, y: 100 } },
] as const;

export type AppID = typeof appRegistry[number]['id'];
export const isAppID = (value: unknown): value is AppID => appRegistry.some(app => app.id === value);
export const getApp = (id: AppID) => appRegistry.find(app => app.id === id)!;
