type SpotlightState = {
    raf: number
    x: number
    y: number
}

const states = new WeakMap<HTMLElement, SpotlightState>()
let finePointer: boolean | null = null

function hasFinePointer() {
    if (finePointer === null) {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            finePointer = false
        } else {
            finePointer =
                window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
                !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        }
    }

    return finePointer
}

export function moveSpotlight(event: PointerEvent) {
    if (event.pointerType === 'touch' || !hasFinePointer()) return

    const el = event.currentTarget as HTMLElement | null
    if (!el) return

    let state = states.get(el)
    if (!state) {
        state = { raf: 0, x: 0, y: 0 }
        states.set(el, state)
    }

    state.x = event.clientX
    state.y = event.clientY

    if (state.raf) return

    state.raf = requestAnimationFrame(() => {
        state.raf = 0

        if (!el.isConnected) {
            states.delete(el)
            return
        }

        const rect = el.getBoundingClientRect()
        el.style.setProperty('--spot-x', `${state.x - rect.left}px`)
        el.style.setProperty('--spot-y', `${state.y - rect.top}px`)
    })
}
