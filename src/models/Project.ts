import mongoose, { Schema, Document, models } from 'mongoose';
import type { ProjectCaseStudy } from '@/lib/content-types';

export interface IProject extends Document, ProjectCaseStudy {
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
    documentationId: { type: String },
    featured: { type: Boolean, default: false },
    featuredOrder: { type: Number, min: 0, max: 999, default: 999 },
    role: { type: String, maxlength: 200 },
    timeline: { type: String, maxlength: 200 },
    problem: { type: String, maxlength: 10000 },
    decisions: [{ type: String, maxlength: 2000 }],
    outcomes: [{ type: String, maxlength: 2000 }],
    lessons: { type: String, maxlength: 10000 },
    additionalSourceUrls: [{ type: String, maxlength: 2048 }]
}, {
    timestamps: true
});

export const Project = models.Project || mongoose.model<IProject>('Project', ProjectSchema);
