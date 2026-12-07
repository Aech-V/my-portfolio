export type ShellCommand = 'search' | 'desktop' | 'left' | 'right' | 'maximize' | 'restore' | 'close';
export function shellCommand(event: { key: string; ctrlKey: boolean; altKey: boolean; metaKey: boolean; shiftKey: boolean; isComposing?: boolean }): ShellCommand | null {
    if (event.isComposing || event.shiftKey) return null;
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') return 'search';
    if (!event.ctrlKey || !event.altKey || event.metaKey) return null;
    const commands: Record<string, ShellCommand> = { d: 'desktop', arrowleft: 'left', arrowright: 'right', m: 'maximize', r: 'restore', w: 'close' };
    return commands[event.key.toLowerCase()] ?? null;
}
