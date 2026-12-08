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
        if (!target.value) return

        const xTo = gsap.quickTo(element, 'x', { duration: 0.45, ease: 'power3.out' })
        const yTo = gsap.quickTo(element, 'y', { duration: 0.45, ease: 'power3.out' })

        const onMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return

            const rect = element.getBoundingClientRect()
            xTo((event.clientX - (rect.left + rect.width / 2)) * strength)
            yTo((event.clientY - (rect.top + rect.height / 2)) * strength)
        }

        const onLeave = () => {
            xTo(0)
            yTo(0)
        }

        element.addEventListener('pointermove', onMove)
        element.addEventListener('pointerleave', onLeave)

        cleanup = () => {
            element.removeEventListener('pointermove', onMove)
            element.removeEventListener('pointerleave', onLeave)
            gsap.killTweensOf(element)
            gsap.set(element, { x: 0, y: 0 })
        }
    })

    onBeforeUnmount(() => {
        cleanup?.()
        cleanup = null
    })
}
