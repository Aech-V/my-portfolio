'use client';
import type { AppID } from '@/lib/app-registry';
import dynamic from 'next/dynamic';
import { Component, type ReactNode } from 'react';

function LoadingApp() { return <div role="status" className="flex h-full items-center justify-center os-surface p-6">Opening app…</div>; }
const renderers = {
    portfolio: dynamic(() => import('@/components/apps/Portfolio'), { loading: LoadingApp }),
    explorer: dynamic(() => import('@/components/apps/FileExplorer'), { loading: LoadingApp }),
    notepad: dynamic(() => import('@/components/apps/Notepad'), { loading: LoadingApp }),
    browser: dynamic(() => import('@/components/apps/Browser'), { loading: LoadingApp }),
    githubViewer: dynamic(() => import('@/components/apps/GithubViewer'), { loading: LoadingApp }),
} satisfies Record<AppID, React.ComponentType>;
class AppBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() {
        if (this.state.failed) return <div role="alert" className="flex h-full flex-col items-center justify-center gap-4 os-surface p-6 text-center"><p>This app could not open. Your saved files and sessions remain on this device.</p><button onClick={() => window.location.reload()} className="rounded border os-border px-4 py-2">Reload workspace</button><a href="/portfolio" className="os-accent underline">Read the portfolio overview</a></div>;
        return this.props.children;
    }
}
export function AppRenderer({ id }: { id: AppID }) { const Renderer = renderers[id]; return <AppBoundary key={id}><Renderer /></AppBoundary>; }
