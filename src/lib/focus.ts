export function restoreFocus(previous: HTMLElement | null) {
    if (previous?.isConnected && !previous.closest('[inert],[aria-hidden="true"]')) previous.focus({ preventScroll: true });
    else {
        const region = document.querySelector<HTMLElement>('[data-active-window="true"]:not([inert])');
        const fallback = region?.querySelector<HTMLElement>('[data-focus-entry]') ?? region?.querySelector<HTMLElement>('[data-window-titlebar]') ?? region ?? document.querySelector<HTMLElement>('[data-menu-trigger="start"], [data-phone-home]');
        fallback?.focus({ preventScroll: true });
    }
}
export function focusAppEntry(id: string | null) {
    const region = id ? document.querySelector<HTMLElement>(`[data-app-region="${id}"]:not([aria-hidden="true"])`) : null;
    if (region?.contains(document.activeElement)) return;
    const entry = region?.querySelector<HTMLElement>('[data-focus-entry]') ?? region?.querySelector<HTMLElement>('[data-window-titlebar]') ?? region;
    (entry ?? document.querySelector<HTMLElement>('[data-menu-trigger="start"], [data-phone-home]'))?.focus({ preventScroll: true });
}
