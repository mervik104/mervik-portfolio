import { onMounted, onUnmounted } from 'vue'
import type { Ref } from 'vue'
import type { Container, ISourceOptions } from '@tsparticles/engine'

const RED = '#ef4444'

export function useParticles(host: Ref<HTMLElement | null>) {
    let container: Container | null = null
    let disposed = false
    let ready = false

    function markReady() {
        if (ready) return
        ready = true
        document.documentElement.setAttribute('data-bg-ready', 'true')
        window.dispatchEvent(new CustomEvent('mervik:bg-ready'))
    }

    async function init() {
        const element = host.value
        if (!element || disposed) return

        // канвас растягивается на весь документ, но контентная колонка плотная —
        // эффект виден только в полях страницы, где они есть (широкие экраны)
        if (window.innerWidth < 1200) {
            markReady()
            return
        }

        const reduceMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches

        // tsparticles грузится только после проверки ширины и только на клиенте.
        // На мобильных эти чанки не запрашиваются вообще.
        let modules: Awaited<ReturnType<typeof Promise.all<[
            Promise<typeof import('@tsparticles/engine')>,
            Promise<typeof import('@tsparticles/interaction-external-grab')>,
            Promise<typeof import('@tsparticles/preset-links')>,
        ]>>>
        try {
            modules = await Promise.all([
                import('@tsparticles/engine'),
                import('@tsparticles/interaction-external-grab'),
                import('@tsparticles/preset-links'),
            ])
        } catch {
            markReady()
            return
        }

        const [{ tsParticles }, { loadExternalGrabInteraction }, { loadLinksPreset }] = modules

        if (disposed || window.innerWidth < 1200) {
            markReady()
            return
        }

        await loadLinksPreset(tsParticles)
        await loadExternalGrabInteraction(tsParticles)

        if (disposed) {
            markReady()
            return
        }

        const area = window.innerWidth * document.body.scrollHeight
        const options: ISourceOptions = {
            preset: 'links',
            // НЕ fullScreen: контейнер растянут на высоту документа, поэтому
            // частицы «листаются» вместе со страницей
            fullScreen: { enable: false },
            // канвас в высоту документа — DPR 1 держит память и FPS
            detectRetina: false,
            fpsLimit: 60,
            pauseOnBlur: true,
            resize: { enable: true },
            background: { color: 'transparent' },
            particles: {
                number: {
                    value: Math.min(420, Math.max(160, Math.floor(area / 13000))),
                    density: { enable: false },
                },
                paint: {
                    color: { value: RED },
                    fill: {
                        enable: true,
                        color: { value: RED },
                        opacity: { min: 0.45, max: 0.95 },
                    },
                },
                size: { value: { min: 1.8, max: 4 } },
                move: {
                    enable: !reduceMotion,
                    speed: reduceMotion ? 0 : { min: 0.25, max: 0.5 },
                    outModes: { default: 'bounce' },
                },
                links: {
                    enable: true,
                    distance: 155,
                    color: RED,
                    opacity: 0.62,
                    width: 1,
                },
            },
            interactivity: {
                detectsOn: 'window',
                events: {
                    onHover: { enable: !reduceMotion, mode: 'grab' },
                    onClick: { enable: false, mode: [] },
                },
                modes: {
                    grab: { distance: 200, links: { opacity: 0.7 } },
                },
            },
        }

        container = (await tsParticles.load({ id: 'tsparticles-bg', element, options })) ?? null
        markReady()
    }

    onMounted(() => {
        void init()
    })

    onUnmounted(() => {
        disposed = true
        container?.destroy()
        container = null
    })
}
