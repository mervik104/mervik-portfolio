import type { Ref } from 'vue'
import { loadGsap, type GsapContext } from '@/composables/useMotion'

type ContactsSceneRefs = {
    root: Ref<HTMLElement | null>
}

export function createContactsScene({ root }: ContactsSceneRefs) {
    let context: GsapContext | null = null

    function clearPending() {
        root.value?.removeAttribute('data-gsap-pending')
    }

    function destroy() {
        context?.revert()
        context = null
    }

    async function build() {
        if (!root.value) return

        const { gsap } = await loadGsap()

        const rootEl = root.value
        if (!rootEl) return

        destroy()

        context = gsap.context(() => {
            const links = gsap.utils.toArray<HTMLElement>('.contact-link', rootEl)

            gsap.set(links, { y: 28, opacity: 0 })

            gsap.to(links, {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                stagger: 0.09,
                scrollTrigger: {
                    trigger: rootEl,
                    start: 'top 90%',
                    once: true,
                },
            })

            clearPending()
        }, rootEl)
    }

    return { build, destroy }
}
