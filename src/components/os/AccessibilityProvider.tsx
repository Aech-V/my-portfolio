'use client';
import { MotionConfig } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
import { useClientReady } from '@/hooks/useClientReady';
export default function AccessibilityProvider({ children }: { children: React.ReactNode }) {
    const reduce = useOSStore(state => state.reduceMotion);
    const dark = useOSStore(state => state.isDarkMode);
    const ready = useClientReady();
    return <MotionConfig reducedMotion={ready && reduce ? 'always' : 'user'}><div className="h-full os-theme" data-theme={!ready || dark ? 'dark' : 'light'} data-reduced-motion={ready && reduce ? 'true' : undefined}>{children}</div></MotionConfig>;
}
