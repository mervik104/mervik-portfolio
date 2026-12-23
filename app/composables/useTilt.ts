import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue'
import { canUsePointerEffects, loadGsap } from './useMotion'

// Лёгкое 3D-покачивание карточки за курсором.
// Отключено на тач-устройствах и при prefers-reduced-motion.
export function useTilt(
    target: Ref<HTMLElement | null>,
    maxAngle = 5,
    disabled?: () => boolean,
) {
    let cleanup: (() => void) | null = null
    let setDisabled: ((value: boolean) => void) | null = null

    const stopDisabledWatch = watch(
        () => disabled?.() ?? false,
        isDisabled => setDisabled?.(isDisabled),
    )

    onMounted(async () => {
        const element = target.value
        if (!element || !canUsePointerEffects()) return

        const { gsap } = await loadGsap()
        if (!target.value || target.value !== element) return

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

        let attached = false
        let disabledState = Boolean(disabled?.())
        let raf = 0
        let pendingX = 0
        let pendingY = 0
        let hasPending = false

        const apply = () => {
            raf = 0
            if (!hasPending || disabledState) return
            hasPending = false

            const rect = element.getBoundingClientRect()
            const px = (pendingX - rect.left) / Math.max(1, rect.width) - 0.5
            const py = (pendingY - rect.top) / Math.max(1, rect.height) - 0.5

            rotateY(px * maxAngle * 2)
            rotateX(-py * maxAngle * 2)
        }

        const onEnter = () => {
            if (!disabledState) element.style.willChange = 'transform'
        }

        const onMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch' || disabledState) return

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
            rotateX(0)
            rotateY(0)
            element.style.willChange = ''
        }

        const attach = () => {
            if (attached || disabledState) return

            element.addEventListener('pointerenter', onEnter, { passive: true })
            element.addEventListener('pointermove', onMove, { passive: true })
            element.addEventListener('pointerleave', onLeave, { passive: true })
            element.addEventListener('pointercancel', onLeave, { passive: true })
            attached = true
        }

        const detach = () => {
            if (!attached) return

            element.removeEventListener('pointerenter', onEnter)
            element.removeEventListener('pointermove', onMove)
            element.removeEventListener('pointerleave', onLeave)
            element.removeEventListener('pointercancel', onLeave)
            attached = false
        }

        const disableReset = () => {
            if (raf) {
                cancelAnimationFrame(raf)
                raf = 0
            }
            hasPending = false
            detach()
            rotateX(0)
            rotateY(0)
            element.style.willChange = ''
        }

        setDisabled = (value: boolean) => {
            disabledState = value
            if (value) disableReset()
            else attach()
        }

        if (disabledState) {
            rotateX(0)
            rotateY(0)
        } else {
            attach()
        }

        cleanup = () => {
            setDisabled = null
            detach()
            if (raf) cancelAnimationFrame(raf)
            gsap.killTweensOf(element)
            gsap.set(element, { rotationX: 0, rotationY: 0 })
            element.style.willChange = ''
        }
    })

    onBeforeUnmount(() => {
        stopDisabledWatch()
        cleanup?.()
        cleanup = null
    })
}
