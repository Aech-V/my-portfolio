import mongoose, { Schema, Document, models } from 'mongoose';

export interface INote extends Document {
    title: string;
    content: string;
    parentId: string;
    createdAt: Date;
    updatedAt: Date;
}

const NoteSchema = new Schema<INote>({
    title: { type: String, required: true, default: 'Untitled' },
    content: { type: String, default: '' },
    parentId: { type: String, default: 'documents' }
}, {
    timestamps: true
});

export const Note = models.Note || mongoose.model<INote>('Note', NoteSchema);