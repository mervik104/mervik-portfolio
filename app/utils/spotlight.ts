export function moveSpotlight(event: PointerEvent) {
    const el = event.currentTarget as HTMLElement | null
    if (!el) return

    const rect = el.getBoundingClientRect()
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
}
