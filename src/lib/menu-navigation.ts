export function menuIndex(key: string, current: number, count: number): number | null {
    if (!count) return null;
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    if (key === 'ArrowDown') return (current + 1 + count) % count;
    if (key === 'ArrowUp') return (current - 1 + count) % count;
    return null;
}
