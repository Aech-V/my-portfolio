import mongoose, { Schema, Document, models } from 'mongoose';

export interface IFolder extends Document {
    name: string;
    parentId: string;
    isSystem: boolean;
}

const FolderSchema = new Schema<IFolder>({
    name: { type: String, required: true },
    parentId: { type: String, required: true, default: 'root' },
    isSystem: { type: Boolean, default: false }
}, {
    timestamps: true
});

export const Folder = models.Folder || mongoose.model<IFolder>('Folder', FolderSchema);