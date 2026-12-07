import type { AppID } from '@/lib/app-registry';
import { Folder, Notebook, Globe, BriefcaseBusiness } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
const icons = { portfolio: BriefcaseBusiness, explorer: Folder, notepad: Notebook, browser: Globe, githubViewer: FaGithub };
export function AppIcon({ id, className }: { id: AppID; className?: string }) { const Icon = icons[id]; return <Icon className={className} />; }
