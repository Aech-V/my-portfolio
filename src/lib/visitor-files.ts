export interface VisitorNote {
    _id: string;
    title: string;
    content: string;
    parentId: string;
    updatedAt: string;
}

export interface VisitorFolder {
    _id: string;
    name: string;
    parentId: string;
    isSystem: boolean;
}

export interface VisitorFiles { notes: VisitorNote[]; folders: VisitorFolder[]; }
export const isVisitorFile = (id: string | null | undefined): boolean => Boolean(id?.startsWith('local-'));

function validateName(value: string, max: number) {
    if (!value.trim() || value.length > max) throw new Error(`Name must contain 1–${max} characters.`);
    return value.trim();
}

function validateParent(files: VisitorFiles, parentId: string, movingId?: string) {
    // Personal files live in personal folders or the two virtual system directories.
    const visited = new Set<string>();
    let cursor = parentId;
    while (cursor !== 'root' && cursor !== 'documents') {
        if (cursor === movingId || visited.has(cursor)) throw new Error('A folder cannot be moved into itself or its descendants.');
        visited.add(cursor);
        const parent = files.folders.find(folder => folder._id === cursor);
        if (!parent) throw new Error('Choose Documents or a personal folder.');
        cursor = parent.parentId;
    }
}

export function saveVisitorNote(files: VisitorFiles, note: VisitorNote): VisitorFiles {
    if (!isVisitorFile(note._id)) throw new Error('Published notes cannot be overwritten.');
    const title = validateName(note.title, 200);
    if (note.content.length > 100_000) throw new Error('Notes are limited to 100,000 characters.');
    validateParent(files, note.parentId);
    const saved = { ...note, title };
    return { ...files, notes: [...files.notes.filter(item => item._id !== note._id), saved] };
}

export function saveVisitorFolder(files: VisitorFiles, folder: VisitorFolder): VisitorFiles {
    if (!isVisitorFile(folder._id) || folder.isSystem) throw new Error('Published folders cannot be changed.');
    const name = validateName(folder.name, 120);
    validateParent(files, folder.parentId, folder._id);
    return { ...files, folders: [...files.folders.filter(item => item._id !== folder._id), { ...folder, name }] };
}

export function removeVisitorFile(files: VisitorFiles, id: string): VisitorFiles {
    if (!isVisitorFile(id)) throw new Error('Published files cannot be deleted.');
    if (files.folders.some(folder => folder.parentId === id) || files.notes.some(note => note.parentId === id)) {
        throw new Error('Folder is not empty. Move or delete its contents first.');
    }
    return { notes: files.notes.filter(note => note._id !== id), folders: files.folders.filter(folder => folder._id !== id) };
}
