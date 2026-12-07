export interface ProjectCaseStudy {
    featured?: boolean; featuredOrder?: number; role?: string; timeline?: string;
    problem?: string; decisions?: string[]; outcomes?: string[]; lessons?: string; additionalSourceUrls?: string[];
}
export interface ProjectItem extends ProjectCaseStudy { _id: string; name: string; category: string; description: string; liveUrl?: string; githubUrl?: string; techStack?: string[]; features?: string[]; documentationId?: string; }
export interface NoteItem { _id: string; title: string; content: string; parentId: string; updatedAt: string; }
export interface FolderItem { _id: string; name: string; parentId: string; isSystem: boolean; }
