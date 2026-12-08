import { loadGsap } from '@/composables/useMotion'

export async function createCursorScene(element: HTMLElement): Promise<(() => void) | null> {
    if (!element.isConnected) return null

    const { gsap } = await loadGsap()
    if (!element.isConnected) return null

    const xTo = gsap.quickTo(element, 'x', { duration: 0.18, ease: 'power3.out' })
    const yTo = gsap.quickTo(element, 'y', { duration: 0.18, ease: 'power3.out' })

    gsap.set(element, {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
    })

    const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return

        xTo(event.clientX)
        yTo(event.clientY)
        element.classList.add('is-visible')
    }

    const onOver = (event: PointerEvent) => {
        const target = event.target as Element | null

        const view = target?.closest?.('.cursor-zoom-in, [data-cursor="view"]')
        const link = target?.closest?.('a')
        const button = target?.closest?.('button, [role="button"]')

        const isView = Boolean(view)
        const isLink = Boolean(link) && !isView
        const isButton = Boolean(button) && !isView
        const interactive = isView || isLink || isButton

        element.classList.toggle('is-hot', interactive)
        element.classList.toggle('is-link', isLink)
        element.classList.toggle('is-button', isButton)
        element.classList.toggle('is-view', isView)
    }

    const onLeaveWindow = () => {
        element.classList.remove('is-visible')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerleave', onLeaveWindow)

    return () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerover', onOver)
        document.removeEventListener('pointerleave', onLeaveWindow)
        gsap.killTweensOf(element)
    }
}
