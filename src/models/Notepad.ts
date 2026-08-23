import mongoose, { Schema, Document, models } from 'mongoose';

export interface INotepad extends Document {
    text: string;
    createdAt: Date;
    updatedAt: Date;
}

const NotepadSchema = new Schema<INotepad>({
    text: {
        type: String,
        required: true,
        maxlength: 2500
    }
}, {
    timestamps: true
});

export const Notepad = models.Notepad || mongoose.model<INotepad>('Notepad', NotepadSchema);