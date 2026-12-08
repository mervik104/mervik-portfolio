// Общие клиентские помощники для анимаций.
// На верхнем уровне модуль не обращается к window/document,
// поэтому безопасен для SSR и статической генерации.

type GsapInstance = typeof import('gsap')['gsap']
type ScrollTriggerStatic = typeof import('gsap/ScrollTrigger')['ScrollTrigger']
type SplitTextStatic = typeof import('gsap/SplitText')['SplitText']

type GsapBundle = {
    gsap: GsapInstance
    ScrollTrigger: ScrollTriggerStatic
    SplitText: SplitTextStatic
}

export type GsapContext = ReturnType<GsapInstance['context']>
export type SplitTextInstance = InstanceType<SplitTextStatic>

let loader: Promise<GsapBundle> | null = null

// Однократно подгружает gsap и регистрирует плагины.
// Вызывать только на клиенте (onMounted или client-only plugin).
export function loadGsap(): Promise<GsapBundle> {
    if (!loader) {
        loader = Promise.all([
            import('gsap'),
            import('gsap/ScrollTrigger'),
            import('gsap/SplitText'),
        ]).then(([gsapModule, scrollTriggerModule, splitTextModule]) => {
            const gsap = gsapModule.gsap
            const ScrollTrigger = scrollTriggerModule.ScrollTrigger
            const SplitText = splitTextModule.SplitText

            gsap.registerPlugin(ScrollTrigger, SplitText)

            return { gsap, ScrollTrigger, SplitText }
        })
    }

    return loader
}

export function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function isCoarsePointer(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
    return window.matchMedia('(pointer: coarse)').matches
}

export function isMobileViewport(): boolean {
    if (typeof window === 'undefined') return true
    return window.innerWidth < 768
}

// Эффекты с курсором и магнитными кнопками только на точном указателе.
export function canUsePointerEffects(): boolean {
    return !prefersReducedMotion() && !isCoarsePointer() && !isMobileViewport()
}

export function formatCount(value: number, locale: string): string {
    return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'ru-RU').format(Math.round(value))
}
