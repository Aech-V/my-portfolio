import type { ProjectItem } from '@/lib/content-types';
// Source-reviewed public projects supplied by Victor. See docs/project-content.md.
// These entries ship with the site; MongoDB supplies additional editorial content.
export const curatedProjects: ProjectItem[] = [
    {
        _id: 'synced', name: 'Synced', category: 'root', featured: true, featuredOrder: 0,
        description: 'A fullstack messaging application with real-time conversations, media sharing, and voice/video calling interfaces. The React client and Express API live in separate repositories.',
        role: 'Frontend and backend development',
        techStack: ['React', 'Vite', 'Zustand', 'Node.js', 'Express', 'Socket.IO', 'MongoDB', 'WebRTC'],
        liveUrl: 'https://synced-five.vercel.app', githubUrl: 'https://github.com/Aech-V/synced-frontend',
        additionalSourceUrls: ['https://github.com/Aech-V/synced-backend'],
        problem: 'Bring conversation history, live messages, media, and calling into one workspace, while keeping a responsive client connected to a persistent backend.',
        decisions: [
            'Separate the React interface from an Express API, using HTTP for stored content and Socket.IO for live conversation events.',
            'Use optimistic messages with temporary IDs, then reconcile them with server acknowledgements.',
            'Use WebRTC for media connections and Socket.IO to exchange call signaling messages.',
        ],
        outcomes: ['Implemented client/server flows for messages, reactions, edits, forwarding, and delivery/read status.', 'Connected voice/video call controls to WebRTC and backend signaling handlers.'],
        features: ['Direct and group conversation interfaces', 'Media uploads and voice-note interfaces', 'Responsive conversation views'],
    },
    {
        _id: 'bug-tracker', name: 'Bug Tracker', category: 'root', featured: true, featuredOrder: 1,
        description: 'An issue-tracking application with searchable list and board views, assignments, priorities, comments, and a recorded activity history.',
        role: 'Frontend and backend development',
        techStack: ['Next.js', 'React', 'TypeScript', 'GraphQL', 'Apollo Client', 'GraphQL Yoga', 'MongoDB', 'NextAuth', 'dnd-kit'],
        liveUrl: 'https://bug-tracker-nu-roan.vercel.app', githubUrl: 'https://github.com/Aech-V/bug-tracker',
        problem: 'Keep issues, ownership, and progress visible in a shared workflow rather than treating each ticket as an isolated record.',
        decisions: ['Define a typed GraphQL schema with generated client and resolver types.', 'Enforce allowed issue-status transitions in both board interactions and backend mutations.', 'Record status changes, assignments, and comments as activities on the ticket.'],
        outcomes: ['Implemented GraphQL queries and mutations for issue creation, updates, assignment, comments, and deletion.', 'Built list and drag-and-drop board views with search and status/priority filtering.'],
        features: ['Ticket activity history', 'Assignee and due-date support', 'Authenticated write operations'],
    },
    {
        _id: 'baseline', name: 'Baseline', category: 'root', featured: true, featuredOrder: 2,
        description: 'A habit-tracking application combining daily routines, focus sessions, execution logs, and consistency analytics in a dashboard.',
        role: 'Frontend development and Firebase integration',
        techStack: ['JavaScript', 'HTML', 'CSS', 'Firebase Authentication', 'Cloud Firestore'],
        liveUrl: 'https://baseline-project.vercel.app', githubUrl: 'https://github.com/Aech-V/Baseline-Project',
        problem: 'Connect daily habit completion with focus time and a history of successes and missed routines so users can reflect on consistency.',
        decisions: ['Use Firebase Authentication and user-scoped Firestore collections for profiles, habits, and execution logs.', 'Subscribe to Firestore updates and cache habits locally to populate the dashboard.', 'Keep habit tracking, timed focus phases, and execution history within one browser application.'],
        outcomes: ['Implemented habit creation, completion, deletion, and execution-log writes.', 'Built focus-session controls, timeline views, analytics interfaces, and CSV export.'],
        features: ['Email/password and Google sign-in integration', 'Habit frequency and streak tracking', 'Focus timer with configurable work/rest defaults'],
    },
    {
        _id: 'early-portfolio', name: 'Personal Portfolio — Early Interface', category: 'root', featured: false, featuredOrder: 4,
        description: 'An early personal portfolio interface exploring typography, responsive navigation, and section-based presentation with HTML, CSS, and Bootstrap. Some copy and metrics in the original demo are template placeholders.',
        role: 'Frontend interface development', techStack: ['HTML', 'CSS', 'Bootstrap'],
        liveUrl: 'https://aech-pi.vercel.app', githubUrl: 'https://github.com/Aech-V/Odekunbi-Victor-Portfolio',
        problem: 'Practice presenting an introduction, selected work, and contact information in a coherent visual layout.',
        decisions: ['Build the page with semantic HTML, custom CSS, and Bootstrap navigation components.', 'Organize the interface into introduction, contact, work, and closing sections.'],
        outcomes: ['Created a static portfolio interface with a collapsible navigation menu and email links.'],
        features: ['Typography and layout exploration', 'Responsive navigation'],
    },
    {
        _id: 'portfolio-os', name: 'Developer Portfolio OS', category: 'root', featured: true, featuredOrder: 3,
        description: 'An interactive operating-system-inspired portfolio with desktop windows, a phone interface, project case studies, local notes, and a shareable portfolio overview.',
        role: 'Full-stack development and interface architecture',
        techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Zustand', 'MongoDB'],
        liveUrl: 'https://my-portfolio-eta-khaki-85.vercel.app', githubUrl: 'https://github.com/Aech-V/my-portfolio',
        problem: 'Present engineering work through an interactive workspace while keeping projects and professional information accessible through direct, shareable pages.',
        decisions: ['Separate the OS shell, app sessions, personal files, and published content into focused state stores.', 'Preserve local drafts and navigation across app switches and reloads, with visible storage failure feedback.', 'Offer public overview and project pages alongside keyboard-operated desktop and mobile interfaces.'],
        outcomes: ['Implemented persistent window movement, resizing, snapping, and app navigation.', 'Built portfolio search, project case studies, personal notes, and bounded GitHub source previews.'],
        features: ['Responsive desktop and phone environments', 'Keyboard menus, dialogs, and reduced-motion settings', 'Deferred app loading and responsive wallpaper assets'],
    },
];
function repositoryKey(value: string | undefined) {
    return value?.replace(/\.git\/?$/i, '').replace(/\/$/, '').toLowerCase();
}
export function portfolioProjects(additional: ProjectItem[]): ProjectItem[] {
    const curatedIds = new Set(curatedProjects.map(project => project._id));
    const repositories = new Set(curatedProjects.flatMap(project => [project.githubUrl, ...(project.additionalSourceUrls ?? [])]).map(repositoryKey).filter(Boolean));
    // Canonical source-reviewed entries take precedence over older database duplicates.
    return [...curatedProjects, ...additional.filter(project => !curatedIds.has(project._id) && (!repositoryKey(project.githubUrl) || !repositories.has(repositoryKey(project.githubUrl))))];
}
