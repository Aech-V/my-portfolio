import mongoose, { Schema, Document, models } from 'mongoose';

export interface IProject extends Document {
    name: string;
    description: string;
    techStack: string[];
    liveUrl?: string;
    githubUrl?: string;
    category: 'web' | 'research' | 'other';
}

const ProjectSchema = new Schema<IProject>({
    name: { type: String, required: true },
    description: { type: String, required: true },
    techStack: { type: [String], required: true },
    liveUrl: { type: String, required: false },
    githubUrl: { type: String, required: false },
    category: { type: String, required: true, enum: ['web', 'research', 'other'] }
}, {
    timestamps: true
});

export const Project = models.Project || mongoose.model<IProject>('Project', ProjectSchema);