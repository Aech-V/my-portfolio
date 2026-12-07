export type MobileBackAction = 'project' | 'directory' | 'browser' | 'repository' | 'home';
export function mobileBackAction(state: { app: string | null; projectId: string | null; directory: string; browserIndex: number; repositoryPath: string }): MobileBackAction {
    if (state.app === 'explorer' && state.projectId) return 'project';
    if (state.app === 'explorer' && state.directory !== 'all') return 'directory';
    if (state.app === 'browser' && state.browserIndex > 0) return 'browser';
    if (state.app === 'githubViewer' && state.repositoryPath) return 'repository';
    return 'home';
}
