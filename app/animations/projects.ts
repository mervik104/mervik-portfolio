import type { Ref } from 'vue'
import { loadGsap, type GsapContext } from '@/composables/useMotion'

type ProjectsSceneRefs = {
    root: Ref<HTMLElement | null>
    grid: Ref<HTMLElement | null>
}

export function createProjectsScene({ root, grid }: ProjectsSceneRefs) {
    let context: GsapContext | null = null

    function clearPending() {
        root.value?.querySelectorAll('[data-gsap-pending]').forEach(element => {
            element.removeAttribute('data-gsap-pending')
        })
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

        const heading = rootEl.querySelector<HTMLElement>('.section-heading')
        const cards = gsap.utils.toArray<HTMLElement>('[data-project]', gridEl)

        context = gsap.context(() => {
            if (heading) {
                gsap.set(heading, { y: 20, opacity: 0 })

                gsap.to(heading, {
                    y: 0,
                    opacity: 1,
                    duration: 0.7,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: heading,
                        start: 'top 90%',
                        once: true,
                    },
                })
            }

            const previousTransitions = cards.map(card => card.style.transitionProperty)
            cards.forEach(card => {
                card.style.transitionProperty = 'none'
            })

            gsap.set(cards, {
                y: 48,
                opacity: 0,
                scale: 0.96,
                rotationY: index => (index % 2 === 0 ? -4 : 4),
                transformPerspective: 1000,
                transformOrigin: 'center center',
            })

            clearPending()

            cards.forEach((card, index) => {
                gsap.to(card, {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    rotationY: 0,
                    duration: 0.95,
                    ease: 'power3.out',
                    delay: (index % 2) * 0.08,
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 88%',
                        once: true,
                    },
                    onComplete: () => {
                        card.style.transitionProperty = previousTransitions[index] || ''
                    },
                })
            })
        }, rootEl)
    }

    return { build, destroy }
}
