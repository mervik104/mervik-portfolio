import type { Ref } from 'vue'
import { loadGsap, type GsapContext } from '@/composables/useMotion'

type StackSceneRefs = {
    root: Ref<HTMLElement | null>
    grid: Ref<HTMLElement | null>
}

export function createStackScene({ root, grid }: StackSceneRefs) {
    let context: GsapContext | null = null

    function clearPending() {
        root.value?.removeAttribute('data-gsap-pending')
    }

    function destroy() {
        context?.revert()
        context = null
    }

    async function build() {
        if (!root.value || !grid.value) return

        const { gsap } = await loadGsap()

        const rootEl = root.value
        const gridEl = grid.value
        if (!rootEl || !gridEl) return

        destroy()

        context = gsap.context(() => {
            const heading = gsap.utils.toArray<HTMLElement>('[data-stack-fade]', rootEl)
            const items = gsap.utils.toArray<HTMLElement>('.stack-item', gridEl)

            gsap.set(heading, { y: 24, opacity: 0 })
            gsap.set(items, { y: 24, opacity: 0 })

            gsap.to(heading, {
                y: 0,
                opacity: 1,
                duration: 0.75,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: rootEl,
                    start: 'top 85%',
                    once: true,
                },
            })

            gsap.to(items, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                stagger: 0.08,
                scrollTrigger: {
                    trigger: gridEl,
                    start: 'top 85%',
                    once: true,
                },
            })

            clearPending()
        }, rootEl)
    }

    return { build, destroy }
}
