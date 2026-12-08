import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { canUsePointerEffects, loadGsap } from './useMotion'

// Лёгкое 3D-покачивание карточки за курсором.
// Отключено на тач-устройствах и при prefers-reduced-motion.
export function useTilt(target: Ref<HTMLElement | null>, maxAngle = 5) {
    let cleanup: (() => void) | null = null

    onMounted(async () => {
        const element = target.value
        if (!element || !canUsePointerEffects()) return

        const { gsap } = await loadGsap()
        if (!target.value) return

        gsap.set(element, {
            x: 0,
            y: 0,
            z: 0,
            transformPerspective: 1000,
            transformOrigin: 'center center',
        })

        // Убираем CSS-transition у transform, чтобы GSAP-тилт был отзывчивым.
        element.style.transitionProperty = 'border-color, box-shadow'

        const rotateX = gsap.quickTo(element, 'rotationX', { duration: 0.45, ease: 'power3.out' })
        const rotateY = gsap.quickTo(element, 'rotationY', { duration: 0.45, ease: 'power3.out' })

        const onMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return

            const rect = element.getBoundingClientRect()
            const px = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5
            const py = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5

            rotateY(px * maxAngle * 2)
            rotateX(-py * maxAngle * 2)
        }

        const onLeave = () => {
            rotateX(0)
            rotateY(0)
        }

        element.addEventListener('pointermove', onMove)
        element.addEventListener('pointerleave', onLeave)

        cleanup = () => {
            element.removeEventListener('pointermove', onMove)
            element.removeEventListener('pointerleave', onLeave)
            gsap.killTweensOf(element)
            gsap.set(element, { rotationX: 0, rotationY: 0 })
        }
    })

    onBeforeUnmount(() => {
        cleanup?.()
        cleanup = null
    })
}
