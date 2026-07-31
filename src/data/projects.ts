export interface ProjectItem {
    id: string;
    name: string;
    description: string;
    techStack: string[];
    liveUrl?: string;
    githubUrl?: string;
}

export const portfolioProjects: ProjectItem[] = [
    {
        id: 'synced-app',
        name: 'Synced - Messaging Platform',
        description: 'A full-stack real-time communication suite built to audit real-time streaming sockets. Features isolated room instances and custom authentication handling.',
        techStack: ['MongoDB', 'Express', 'React', 'Node.js', 'Socket.io'],
        githubUrl: 'https://github.com'
    },
    {
        id: 'perception-thesis',
        name: 'Autonomous Vehicle Perception System',
        description: 'A deep learning single-pass hybrid model engineered for real-time semantic segmentation tasks on embedded edge processors.',
        techStack: ['Python', 'PyTorch', 'CNN', 'Vision Transformers'],
    },
    {
        id: 'bug-tracker',
        name: 'NextJS Apollo Issue Tracker',
        description: 'An enterprise-tier issue pipeline featuring full state synchronization, optimized redirect hooks, and persistent dashboard caching frameworks.',
        techStack: ['Next.js', 'Apollo Client', 'GraphQL', 'Firebase'],
        liveUrl: 'https://vercel.app'
    }
];