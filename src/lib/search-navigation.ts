import type { SearchResult } from './portfolio-search';
import type { AppID } from './app-registry';
export function openSearchResult(result: SearchResult, actions: {
    openApp: (id: AppID) => void;
    openNote: (note: { id: string; title: string; content: string }) => void;
    updateExplorer: (update: { directory: string; projectId: string | null; search: string }) => void;
    selectDraft: (id: string) => void;
}) {
    if (result.kind === 'app') actions.openApp(result.id);
    if (result.kind === 'project') { actions.updateExplorer({ directory: !result.project.category || result.project.category === 'root' ? 'all' : result.project.category, projectId: result.id, search: '' }); actions.openApp('explorer'); }
    if (result.kind === 'folder') { actions.updateExplorer({ directory: result.id, projectId: null, search: '' }); actions.openApp('explorer'); }
    if (result.kind === 'note') actions.openNote({ id: result.id, title: result.note.title, content: result.note.content });
    if (result.kind === 'draft') { actions.selectDraft(result.id); actions.openApp('notepad'); }
}
