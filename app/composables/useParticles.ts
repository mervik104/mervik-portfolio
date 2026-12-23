import { onMounted, onUnmounted } from 'vue'
import type { Ref } from 'vue'
import type { Container, Engine, ISourceOptions } from '@tsparticles/engine'

const RED = '#ff3b3b'
const PARTICLES_SEED_LEFT = 42
const PARTICLES_SEED_RIGHT = 43
const MIN_DESKTOP_WIDTH = 1200
const MIN_GUTTER_WIDTH = 40
const PARTICLES_AREA_DIVISOR = 18000

function createSeededRandom(seed: number) {
    let s = seed >>> 0
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0
        return s / 4294967296
    }
}

// Кэшируем инициализацию движка на уровне модуля:
// 1. На широком экране чанки начинают грузиться параллельно и только один раз.
// 2. При повторном монтировании компонента загрузка вообще не ждёт сеть и плагины.
let enginePromise: Promise<Engine | null> | null = null

function loadEngine(): Promise<Engine | null> {
    if (enginePromise) return enginePromise

    enginePromise = Promise.all([
        import('@tsparticles/engine'),
        import('@tsparticles/interaction-external-grab'),
        import('@tsparticles/preset-links'),
    ])
        .then(async ([{ tsParticles }, { loadExternalGrabInteraction }, { loadLinksPreset }]) => {
            await Promise.all([
                loadLinksPreset(tsParticles),
                loadExternalGrabInteraction(tsParticles),
            ])
            return tsParticles
        })
        .catch(() => {
            enginePromise = null
            return null
        })

    return enginePromise
}

function createOptions(reduceMotion: boolean): ISourceOptions {
    return {
        preset: 'links',
        fullScreen: { enable: false },
        detectRetina: false,
        fpsLimit: 60,
        pauseOnBlur: true,
        pauseOnOutsideViewport: true,
        resize: { enable: true },
        background: { color: 'transparent' },
        particles: {
            number: {
                value: 0,
                density: { enable: false },
            },
            paint: {
                color: { value: RED },
                fill: {
                    enable: true,
                    color: { value: RED },
                    opacity: { min: 0.4, max: 0.95 },
                },
            },
            size: { value: { min: 1.5, max: 4 } },
            move: {
                enable: !reduceMotion,
                speed: reduceMotion ? 0 : { min: 0.25, max: 0.5 },
                outModes: { default: 'bounce' },
            },
            links: {
                enable: true,
                distance: 200,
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
                grab: { distance: 230, links: { opacity: 0.95 } },
            },
        },
    }
}

function particleCount(width: number, height: number) {
    const area = width * height
    return Math.min(600, Math.max(24, Math.floor(area / PARTICLES_AREA_DIVISOR)))
}

export function useParticles(
    leftHost: Ref<HTMLElement | null>,
    rightHost: Ref<HTMLElement | null>,
) {
    let containers: Container[] = []
    let disposed = false
    let ready = false
    let initToken = 0
    let resizeTimer = 0
    let lastWidth = 0
    let lastHeight = 0

    function markReady() {
        if (ready) return
        ready = true
        document.documentElement.setAttribute('data-bg-ready', 'true')
        window.dispatchEvent(new CustomEvent('mervik:bg-ready'))
    }

    function destroyContainers() {
        containers.forEach(container => container.destroy())
        containers = []
    }

    function getMetrics() {
        const left = leftHost.value
        const right = rightHost.value
        if (!left || !right) return null

        const width = Math.min(left.clientWidth, right.clientWidth)
        const height = Math.max(
            left.clientHeight,
            right.clientHeight,
            document.body.scrollHeight,
        )

        return { left, right, width, height }
    }

    function shouldRender(width: number) {
        return window.innerWidth >= MIN_DESKTOP_WIDTH && width >= MIN_GUTTER_WIDTH
    }

    async function createContainer(
        tsParticles: Engine,
        id: string,
        element: HTMLElement,
        width: number,
        height: number,
        seed: number,
        reduceMotion: boolean,
    ) {
        const options = createOptions(reduceMotion)
        const container = await tsParticles.load({ id, element, options })

        if (!container) return null

        const rand = createSeededRandom(seed)
        const count = particleCount(width, height)

        for (let i = 0; i < count; i++) {
            container.particles.addParticle({
                x: rand() * width,
                y: rand() * height,
            })
        }

        container.draw(false)
        return container
    }

    // Запускаем предзагрузку чанков сразу при вызове composable (до onMounted),
    // чтобы к моменту появления DOM они уже были в кэше/в процессе загрузки.
    if (typeof window !== 'undefined' && window.innerWidth >= MIN_DESKTOP_WIDTH) {
        void loadEngine()
    }

    async function init() {
        if (disposed) return

        const metrics = getMetrics()
        if (!metrics) return

        if (!shouldRender(metrics.width)) {
            destroyContainers()
            markReady()
            return
        }

        const token = ++initToken
        destroyContainers()

        const tsParticles = await loadEngine()

        if (!tsParticles || disposed || token !== initToken) {
            if (!disposed) markReady()
            return
        }

        const current = getMetrics()
        if (!current || !shouldRender(current.width)) {
            markReady()
            return
        }

        const reduceMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches

        lastWidth = current.width
        lastHeight = current.height

        const [leftContainer, rightContainer] = await Promise.all([
            createContainer(
                tsParticles,
                'tsparticles-bg-left',
                current.left,
                current.width,
                current.height,
                PARTICLES_SEED_LEFT,
                reduceMotion,
            ),
            createContainer(
                tsParticles,
                'tsparticles-bg-right',
                current.right,
                current.width,
                current.height,
                PARTICLES_SEED_RIGHT,
                reduceMotion,
            ),
        ])

        if (disposed || token !== initToken) {
            leftContainer?.destroy()
            rightContainer?.destroy()
            return
        }

        containers = [leftContainer, rightContainer].filter(
            (container): container is Container => Boolean(container),
        )

        markReady()
    }

    function scheduleResize() {
        window.clearTimeout(resizeTimer)
        resizeTimer = window.setTimeout(() => {
            if (disposed) return

            const metrics = getMetrics()
            if (!metrics) return

            if (!shouldRender(metrics.width)) {
                initToken++
                destroyContainers()
                markReady()
                return
            }

            if (
                containers.length === 0 ||
                Math.abs(metrics.width - lastWidth) > 1 ||
                Math.abs(metrics.height - lastHeight) > 1
            ) {
                void init()
            }
        }, 150)
    }

    onMounted(() => {
        void init()
        window.addEventListener('resize', scheduleResize, { passive: true })
    })

    onUnmounted(() => {
        disposed = true
        initToken++
        window.clearTimeout(resizeTimer)
        window.removeEventListener('resize', scheduleResize)
        destroyContainers()
    })
}
