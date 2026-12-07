import { Folder } from '@/models/Folder';
import { ApiError, objectId } from './api-validation';

/** Check the ancestor chain, including existing cycles and missing parents. */
export async function validateParent(value: unknown, movingId?: string): Promise<string> {
    if (typeof value !== 'string') throw new ApiError(400, 'Invalid parent folder.');
    const parentId = value === 'root' || value === 'documents' ? value : objectId(value);
    const seen = new Set<string>();
    let cursor = parentId;
    while (cursor !== 'root' && cursor !== 'documents') {
        cursor = objectId(cursor);
        if (cursor === movingId || seen.has(cursor)) throw new ApiError(409, 'A folder cannot be moved into itself or its descendants.');
        seen.add(cursor);
        const folder = await Folder.findById(cursor).lean();
        if (!folder) throw new ApiError(400, 'Parent folder does not exist.');
        cursor = folder.parentId;
    }
    return parentId;
}
