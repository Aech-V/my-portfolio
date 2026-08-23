import mongoose, { Schema, Document, models } from 'mongoose';

export interface IProject extends Document {
    name: string;
    category: string;
    description: string;
    techStack: string[];
    features: string[];
    liveUrl?: string;
    githubUrl?: string;
    documentationId?: string;
}

const ProjectSchema = new Schema<IProject>({
    name: { type: String, required: true },
    category: { type: String, required: true, default: 'root' },
    description: { type: String, required: true },
    techStack: [{ type: String }],
    features: [{ type: String }],
    liveUrl: { type: String },
    githubUrl: { type: String },
    documentationId: { type: String }
}, {
    timestamps: true
});

export const Project = models.Project || mongoose.model<IProject>('Project', ProjectSchema);