export interface Point { x: number; y: number; }
export interface Size { width: number; height: number; }
export interface WindowRect extends Point, Size {}
export type SnapSide = 'left' | 'right';
export const taskbarHeight = 48;
export const minimumWindowSize: Size = { width: 360, height: 240 };
export function workArea(viewport: Size): Size {
    return { width: Math.max(1, Number.isFinite(viewport.width) ? viewport.width : 1280), height: Math.max(1, (Number.isFinite(viewport.height) ? viewport.height : 720) - taskbarHeight) };
}
export function boundWindow(rect: WindowRect, viewport: Size): WindowRect {
    const area = workArea(viewport);
    const width = Math.min(area.width, Math.max(Math.min(minimumWindowSize.width, area.width), Number.isFinite(rect.width) ? rect.width : minimumWindowSize.width));
    const height = Math.min(area.height, Math.max(Math.min(minimumWindowSize.height, area.height), Number.isFinite(rect.height) ? rect.height : minimumWindowSize.height));
    return { width, height, x: Math.min(Math.max(0, Number.isFinite(rect.x) ? rect.x : 0), area.width - width), y: Math.min(Math.max(0, Number.isFinite(rect.y) ? rect.y : 0), area.height - height) };
}
export function snapRect(side: SnapSide, viewport: Size): WindowRect {
    const area = workArea(viewport);
    const leftWidth = Math.floor(area.width / 2);
    return { x: side === 'left' ? 0 : leftWidth, y: 0, width: side === 'left' ? leftWidth : area.width - leftWidth, height: area.height };
}
export function resizeWindow(rect: WindowRect, edge: string, delta: Point, viewport: Size): WindowRect {
    const area = workArea(viewport);
    const minWidth = Math.min(minimumWindowSize.width, area.width);
    const minHeight = Math.min(minimumWindowSize.height, area.height);
    let { x, y, width, height } = rect;
    if (edge.includes('e')) width = Math.min(area.width - x, Math.max(minWidth, width + delta.x));
    if (edge.includes('s')) height = Math.min(area.height - y, Math.max(minHeight, height + delta.y));
    if (edge.includes('w')) { const next = Math.max(0, Math.min(x + delta.x, x + width - minWidth)); width += x - next; x = next; }
    if (edge.includes('n')) { const next = Math.max(0, Math.min(y + delta.y, y + height - minHeight)); height += y - next; y = next; }
    return boundWindow({ x, y, width, height }, viewport);
}
