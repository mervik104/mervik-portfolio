import type { Ref } from 'vue'
import {
    isCoarsePointer,
    isMobileViewport,
    loadGsap,
    type GsapContext,
    type SplitTextInstance,
} from '@/composables/useMotion'

type HeroSceneRefs = {
    root: Ref<HTMLElement | null>
    title: Ref<HTMLElement | null>
    tagline: Ref<HTMLElement | null>
}

export function createHeroScene({ root, title, tagline }: HeroSceneRefs) {
    let context: GsapContext | null = null
    let splits: SplitTextInstance[] = []

    function clearPending() {
        root.value?.querySelectorAll('[data-gsap-pending]').forEach(element => {
            element.removeAttribute('data-gsap-pending')
        })
    }

    function destroy() {
        context?.revert()
        context = null
        splits.forEach(split => split.revert())
        splits = []
    }

    async function build() {
        if (!root.value || !title.value || !tagline.value) return

        const { gsap, SplitText } = await loadGsap()

        const rootEl = root.value
        const titleEl = title.value
        const taglineEl = tagline.value
        if (!rootEl || !titleEl || !taglineEl) return

        destroy()

        const simple = isMobileViewport() || isCoarsePointer()

        context = gsap.context(() => {
            const titleSplit = SplitText.create(titleEl, {
                type: 'chars',
                charsClass: 'hero-char',
                aria: 'auto',
            })

            const taglineSplit = SplitText.create(taglineEl, {
                type: 'lines',
                mask: 'lines',
                linesClass: 'hero-line',
                aria: 'auto',
            })

            const titleChars = titleSplit.chars as HTMLElement[]
            const taglineLines = taglineSplit.lines as HTMLElement[]
            const fades = gsap.utils.toArray<HTMLElement>('[data-hero-fade]', rootEl)

            splits.push(titleSplit, taglineSplit)

            gsap.set(titleChars, {
                opacity: 0,
                transformPerspective: 900,
                z: simple ? 0 : -260,
                rotationX: simple ? 0 : 40,
                rotationY: simple ? 0 : -16,
                yPercent: simple ? 30 : 0,
                force3D: true,
            })

            gsap.set(taglineLines, { yPercent: 112, opacity: 0 })
            gsap.set(fades, { y: 20, opacity: 0 })

            // Снимаем CSS-заготовку после gsap.set — вспышки финального кадра нет.
            clearPending()

            const timeline = gsap.timeline({
                defaults: { ease: 'power4.out' },
            })

            timeline.to(titleChars, {
                opacity: 1,
                z: 0,
                rotationX: 0,
                rotationY: 0,
                yPercent: 0,
                duration: simple ? 0.55 : 0.72,
                stagger: { each: simple ? 0.012 : 0.02, from: 'start' },
            }, 0)

            timeline.to(taglineLines, {
                opacity: 1,
                yPercent: 0,
                duration: 0.55,
                stagger: 0.05,
            }, 0.1)

            timeline.to(fades, {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.06,
            }, 0.16)
        }, rootEl)
    }

    return { build, destroy }
}
