'use client';
import { useShallow } from 'zustand/react/shallow';
import { ActionMenu } from './ActionMenu';
import { useOSStore } from '@/store/useOSStore';
export default function ContextMenu() {
    const { isContextMenuOpen, contextMenuPos, toggleContextMenu, toggleTheme, isDarkMode, resetLayout, desktopIconsVisible, toggleDesktopIcons, setStartMenuOpen } = useOSStore(useShallow(state => ({ isContextMenuOpen: state.isContextMenuOpen, contextMenuPos: state.contextMenuPos, toggleContextMenu: state.toggleContextMenu, toggleTheme: state.toggleTheme, isDarkMode: state.isDarkMode, resetLayout: state.resetLayout, desktopIconsVisible: state.desktopIconsVisible, toggleDesktopIcons: state.toggleDesktopIcons, setStartMenuOpen: state.setStartMenuOpen })));
    if (!isContextMenuOpen) return null;
    return <ActionMenu label="Desktop actions" position={contextMenuPos} onClose={()=>toggleContextMenu(false)} items={[
        {label:'Search portfolio',action:()=>setStartMenuOpen(true)},
        {label:'Show desktop icons',checked:desktopIconsVisible,action:toggleDesktopIcons},
        {label:'Reset window layout',action:resetLayout},
        {label:'Dark wallpaper',checked:isDarkMode,action:toggleTheme},
    ]} />;
}
