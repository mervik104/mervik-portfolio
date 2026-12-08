import { nextTick, onBeforeUnmount, onMounted, watch, type Ref } from 'vue'
import { prefersReducedMotion } from './useMotion'

export type GsapScene = {
    build: () => void | Promise<void>
    destroy: () => void
}

type UseGsapSceneOptions = {
    root: Ref<HTMLElement | null>
    scene: GsapScene
    rebuildOnLocale?: boolean
}

function clearPending(root: HTMLElement | null) {
    if (!root) return

    root.removeAttribute('data-gsap-pending')
    root.querySelectorAll('[data-gsap-pending]').forEach(element => {
        element.removeAttribute('data-gsap-pending')
    })
}

export function useGsapScene({ root, scene, rebuildOnLocale = false }: UseGsapSceneOptions) {
    let disposed = false

    onMounted(() => {
        if (prefersReducedMotion()) {
            clearPending(root.value)
            return
        }

        void scene.build()
    })

    if (rebuildOnLocale) {
        const { locale } = useI18n()

        watch(locale, async () => {
            if (disposed || prefersReducedMotion()) return

            scene.destroy()
            await nextTick()
            if (!disposed) void scene.build()
        })
    }

    onBeforeUnmount(() => {
        disposed = true
        scene.destroy()
    })
}
