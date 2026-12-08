import type { Ref } from 'vue'
import { loadGsap, type GsapContext } from '@/composables/useMotion'

type ScrollProgressRefs = {
    root: Ref<HTMLElement | null>
    bar: Ref<HTMLElement | null>
}

export function createScrollProgressScene({ root, bar }: ScrollProgressRefs) {
    let context: GsapContext | null = null

    function destroy() {
        context?.revert()
        context = null
    }

    async function build() {
        if (!root.value || !bar.value) return

        const { gsap } = await loadGsap()

        const rootEl = root.value
        const barEl = bar.value
        if (!rootEl || !barEl) return

        destroy()

        context = gsap.context(() => {
            gsap.set(barEl, { scaleX: 0, transformOrigin: 'left center' })

            gsap.to(barEl, {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: {
                    start: 0,
                    end: 'max',
                    scrub: 0.3,
                },
            })

            rootEl.style.opacity = '1'
        }, rootEl)
    }

    return { build, destroy }
}
