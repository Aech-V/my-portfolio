'use client';
import { useReducedMotion } from 'framer-motion';
import { useOSStore } from '@/store/useOSStore';
export function useMotionPreference() {
    const requested = useOSStore(state => state.reduceMotion);
    const system = useReducedMotion();
    return requested || system === true;
}
