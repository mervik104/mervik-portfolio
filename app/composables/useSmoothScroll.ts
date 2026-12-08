import { onBeforeUnmount, onMounted } from 'vue'
import type Lenis from 'lenis'
import { loadGsap, prefersReducedMotion } from './useMotion'

// Один экземпляр Lenis на всё приложение. ScrollTrigger обновляется
// из того же тикера gsap, поэтому в приложении нет второго rAF-цикла.
let lenis: Lenis | null = null
let initializing: Promise<void> | null = null
let teardown: (() => void) | null = null
let subscribers = 0

type ScrollDestination = string | number | HTMLElement

function destroy(): void {
    teardown?.()
    teardown = null
    lenis = null
    initializing = null
}

async function init(): Promise<void> {
    if (typeof window === 'undefined') return
    if (prefersReducedMotion()) return
    if (lenis) return
    if (initializing) return initializing

    initializing = (async () => {
        const { default: LenisCtor } = await import('lenis')
        const { gsap, ScrollTrigger } = await loadGsap()

        // Пока грузились модули, компонент мог размонтироваться.
        if (subscribers <= 0 || lenis) return

        const instance = new LenisCtor({
            duration: 0.6,
            easing: time => Math.min(1, 1.001 - Math.pow(2, -10 * time)),
            smoothWheel: true,
            wheelMultiplier: 1.05,
            touchMultiplier: 1.2,
        })

        lenis = instance

        const onScroll = () => ScrollTrigger.update()
        instance.on('scroll', onScroll)

        const tick = (time: number) => instance.raf(time * 1000)
        gsap.ticker.add(tick)
        gsap.ticker.lagSmoothing(0)

        const onClick = (event: MouseEvent) => {
            if (event.defaultPrevented || event.button !== 0) return
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

            const link = (event.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
            if (!link) return

            const hash = link.getAttribute('href')
            if (!hash || hash === '#') return
            if (link.hasAttribute('download') || link.target === '_blank') return

            const target = document.querySelector(hash)
            if (!target) return

            event.preventDefault()

            if (window.location.hash !== hash) {
                window.history.pushState(null, '', hash)
            }

            scrollTo(hash)

            // Skip-link должен не только прокрутить, но и перевести фокус.
            if (link.classList.contains('sr-only') && target instanceof HTMLElement) {
                target.setAttribute('tabindex', '-1')
                target.focus({ preventScroll: true })
            }
        }

        const onLoad = () => ScrollTrigger.refresh()

        document.addEventListener('click', onClick)
        window.addEventListener('load', onLoad, { once: true })

        // После загрузки шрифтов высоты секций меняются — пересчитываем триггеры.
        if (document.fonts?.ready) {
            document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {})
        }

        teardown = () => {
            document.removeEventListener('click', onClick)
            window.removeEventListener('load', onLoad)
            instance.off('scroll', onScroll)
            gsap.ticker.remove(tick)
            instance.destroy()
        }
    })()

    return initializing
}

export function scrollTo(
    target: ScrollDestination,
    options: { offset?: number; immediate?: boolean } = {},
): void {
    if (typeof window === 'undefined') return

    let destination: ScrollDestination = target

    if (typeof target === 'string') {
        const element = document.querySelector(target) as HTMLElement | null
        if (element) {
            destination = element
        } else {
            const numeric = Number(target)
            destination = Number.isFinite(numeric) ? numeric : 0
        }
    }

    if (lenis) {
        lenis.scrollTo(destination, {
            offset: options.offset ?? 0,
            immediate: options.immediate ?? false,
            duration: options.immediate ? 0 : 0.8,
        })
        return
    }

    if (destination instanceof HTMLElement) {
        destination.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
        })
        return
    }

    window.scrollTo({
        top: typeof destination === 'number' ? destination : 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
}

export function useSmoothScroll() {
    onMounted(() => {
        subscribers += 1
        void init()
    })

    onBeforeUnmount(() => {
        subscribers = Math.max(0, subscribers - 1)
        if (subscribers === 0) destroy()
    })

    return {
        scrollTo,
        stop: () => lenis?.stop(),
        start: () => lenis?.start(),
    }
}
