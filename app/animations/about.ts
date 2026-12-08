import type { Ref } from 'vue'
import {
    loadGsap,
    type GsapContext,
    type SplitTextInstance,
} from '@/composables/useMotion'

type AboutSceneRefs = {
    root: Ref<HTMLElement | null>
    text: Ref<HTMLElement | null>
}

export function createAboutScene({ root, text }: AboutSceneRefs) {
    let context: GsapContext | null = null
    let splits: SplitTextInstance[] = []

    function clearPending() {
        root.value?.removeAttribute('data-gsap-pending')
    }

    function destroy() {
        context?.revert()
        context = null
        splits.forEach(split => split.revert())
        splits = []
    }

    async function build() {
        if (!root.value || !text.value) return

        const { gsap, SplitText } = await loadGsap()

        const rootEl = root.value
        const textEl = text.value
        if (!rootEl || !textEl) return

        destroy()

        context = gsap.context(() => {
            const blocks = gsap.utils.toArray<HTMLElement>('.about-block', textEl)
            const lead = textEl.querySelector<HTMLElement>('.about-lead')
            const words: Element[] = []

            blocks.forEach(block => {
                if (block === lead) return

                const paragraph = block.querySelector('p')
                if (!paragraph) return

                const split = SplitText.create(paragraph, {
                    type: 'words',
                    wordsClass: 'about-word',
                    aria: 'auto',
                })

                splits.push(split)
                words.push(...split.words)
            })

            gsap.set(words, { opacity: 0.4 })

            gsap.to(words, {
                opacity: 1,
                ease: 'none',
                stagger: 0.1,
                scrollTrigger: {
                    trigger: textEl,
                    start: 'top 82%',
                    end: 'bottom 58%',
                    scrub: 0.6,
                },
            })

            gsap.utils.toArray<HTMLElement>('[data-about-fade]', rootEl).forEach(element => {
                gsap.from(element, {
                    y: 30,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 90%',
                        once: true,
                    },
                })
            })

            clearPending()
        }, rootEl)
    }

    return { build, destroy }
}
