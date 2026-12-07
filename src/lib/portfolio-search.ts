import { appRegistry, type AppID } from './app-registry';
import type { ProjectItem, NoteItem, FolderItem } from './content-types';
export type SearchResult =
    | { kind: 'app'; id: AppID; title: string; detail: string }
    | { kind: 'project'; id: string; title: string; detail: string; project: ProjectItem }
    | { kind: 'note'; id: string; title: string; detail: string; note: NoteItem }
    | { kind: 'folder'; id: string; title: string; detail: string }
    | { kind: 'draft'; id: string; title: string; detail: string };
export interface SearchContent {
    projects: ProjectItem[]; notes: NoteItem[]; folders: FolderItem[];
    drafts: { key: string; title: string; content: string; dirty: boolean }[];
}
export function searchPortfolio(query: string, content: SearchContent): SearchResult[] {
    const tokens = query.trim().toLowerCase().slice(0, 200).split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    const rows: { result: SearchResult; body: string }[] = [
        ...appRegistry.map(app => ({ result: { kind: 'app', id: app.id, title: app.name, detail: 'Application' } as SearchResult, body: app.mobileName })),
        ...content.projects.map(project => ({ result: { kind: 'project', id: project._id, title: project.name, detail: project.role || 'Project case study', project } as SearchResult, body: [project.description, project.role, project.problem, ...(project.techStack ?? []), ...(project.features ?? [])].join(' ') })),
        ...content.notes.map(note => ({ result: { kind: 'note', id: note._id, title: note.title, detail: note._id.startsWith('local-') ? 'Personal note · this device' : 'Published note', note } as SearchResult, body: note.content })),
        ...content.folders.map(folder => ({ result: { kind: 'folder', id: folder._id, title: folder.name, detail: folder._id.startsWith('local-') ? 'Personal folder · this device' : 'Published folder' } as SearchResult, body: '' })),
        ...content.drafts.filter(draft => draft.dirty).map(draft => ({ result: { kind: 'draft', id: draft.key, title: draft.title, detail: 'Unsaved draft · this device' } as SearchResult, body: draft.content })),
    ];
    return rows.filter(row => tokens.every(token => `${row.result.title} ${row.body}`.toLowerCase().includes(token)))
        .sort((a, b) => Number(tokens.every(token => b.result.title.toLowerCase().includes(token))) - Number(tokens.every(token => a.result.title.toLowerCase().includes(token))) || a.result.title.localeCompare(b.result.title))
        .slice(0, 30).map(row => row.result);
}
