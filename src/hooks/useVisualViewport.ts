'use client';
import { useEffect, useState } from 'react';
export function useVisualViewport() {
    const [viewport, setViewport] = useState<{ height: number; top: number } | null>(null);
    useEffect(() => {
        const visual = window.visualViewport;
        const update = () => setViewport({ height: visual?.height ?? innerHeight, top: visual?.offsetTop ?? 0 });
        const frame = requestAnimationFrame(update); visual?.addEventListener('resize', update); visual?.addEventListener('scroll', update);
        window.addEventListener('resize', update);
        return () => { cancelAnimationFrame(frame); visual?.removeEventListener('resize', update); visual?.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
    }, []);
    return viewport;
}
