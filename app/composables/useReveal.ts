import { onMounted, onUnmounted } from 'vue'

// Настройка момента появления секций.
// Положительный нижний rootMargin расширяет зону срабатывания вниз —
// блок появляется раньше, ещё до того, как до него докрутили.
const REVEAL_THRESHOLD = 0.01
const REVEAL_ROOT_MARGIN = '0px 0px 12% 0px'

export function useReveal() {
    let observer: IntersectionObserver | null = null
    let mutation: MutationObserver | null = null

    const reduceMotion = () =>
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const reveal = (el: Element) => {
        el.setAttribute('data-revealed', 'true')
    }

    const revealAll = () => {
        document.querySelectorAll('.reveal:not([data-revealed="true"])').forEach(reveal)
    }

    const observe = (el: Element) => {
        if (el.getAttribute('data-revealed') === 'true') return
        observer?.observe(el)
    }

    const scan = () => {
        if (reduceMotion()) {
            revealAll()
            return
        }
        document.querySelectorAll('.reveal').forEach(observe)
    }

    onMounted(() => {
        if (reduceMotion()) {
            revealAll()
            return
        }

        observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        reveal(entry.target)
                        observer?.unobserve(entry.target)
                    }
                })
            },
            { threshold: REVEAL_THRESHOLD, rootMargin: REVEAL_ROOT_MARGIN }
        )

        scan()

        // Filtered project cards are added/removed dynamically — keep observing.
        mutation = new MutationObserver(() => scan())
        mutation.observe(document.body, { childList: true, subtree: true })
    })

    onUnmounted(() => {
        observer?.disconnect()
        observer = null
        mutation?.disconnect()
        mutation = null
    })
}
