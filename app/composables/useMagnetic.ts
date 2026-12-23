import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { canUsePointerEffects, loadGsap } from './useMotion'

// Магнитный эффект: содержимое тянется к курсору в пределах элемента.
// Работает только на точном указателе и не трогает prefers-reduced-motion.
export function useMagnetic(target: Ref<HTMLElement | null>, strength = 0.24) {
    let cleanup: (() => void) | null = null

    onMounted(async () => {
        const element = target.value
        if (!element || !canUsePointerEffects()) return

        const { gsap } = await loadGsap()
        if (!target.value || target.value !== element) return

        const xTo = gsap.quickTo(element, 'x', { duration: 0.45, ease: 'power3.out' })
        const yTo = gsap.quickTo(element, 'y', { duration: 0.45, ease: 'power3.out' })

        let raf = 0
        let pendingX = 0
        let pendingY = 0
        let hasPending = false

        const apply = () => {
            raf = 0
            if (!hasPending) return
            hasPending = false

            const rect = element.getBoundingClientRect()
            xTo((pendingX - (rect.left + rect.width / 2)) * strength)
            yTo((pendingY - (rect.top + rect.height / 2)) * strength)
        }

        const onEnter = () => {
            element.style.willChange = 'transform'
        }

        const onMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return

            pendingX = event.clientX
            pendingY = event.clientY
            hasPending = true
            element.style.willChange = 'transform'

            if (!raf) raf = requestAnimationFrame(apply)
        }

        const onLeave = () => {
            if (raf) {
                cancelAnimationFrame(raf)
                raf = 0
            }
            hasPending = false
            xTo(0)
            yTo(0)
            element.style.willChange = ''
        }

        element.addEventListener('pointerenter', onEnter, { passive: true })
        element.addEventListener('pointermove', onMove, { passive: true })
        element.addEventListener('pointerleave', onLeave, { passive: true })
        element.addEventListener('pointercancel', onLeave, { passive: true })

        cleanup = () => {
            element.removeEventListener('pointerenter', onEnter)
            element.removeEventListener('pointermove', onMove)
            element.removeEventListener('pointerleave', onLeave)
            element.removeEventListener('pointercancel', onLeave)
            if (raf) cancelAnimationFrame(raf)
            gsap.killTweensOf(element)
            gsap.set(element, { x: 0, y: 0 })
            element.style.willChange = ''
        }
    })

    onBeforeUnmount(() => {
        cleanup?.()
        cleanup = null
    })
}
