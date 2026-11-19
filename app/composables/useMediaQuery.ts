import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useMediaQuery(query: string) {
    const matches = ref(false)
    let media: MediaQueryList | null = null

    function onChange(event: MediaQueryListEvent) {
        matches.value = event.matches
    }

    onMounted(() => {
        if (typeof window.matchMedia !== 'function') return
        media = window.matchMedia(query)
        matches.value = media.matches
        media.addEventListener('change', onChange)
    })

    onBeforeUnmount(() => {
        media?.removeEventListener('change', onChange)
        media = null
    })

    return matches
}
