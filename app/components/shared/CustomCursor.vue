<template>
    <div v-if="enabled" ref="cursorEl" class="custom-cursor" aria-hidden="true">
        <span class="custom-cursor__ring" />
    </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { canUsePointerEffects } from '@/composables/useMotion'
import { createCursorScene } from '@/animations/cursor'

const enabled = ref(false)
const cursorEl = ref<HTMLElement | null>(null)

let cleanup: (() => void) | null = null

onMounted(async () => {
    if (!canUsePointerEffects()) return

    enabled.value = true
    await nextTick()

    const element = cursorEl.value
    if (!element) return

    cleanup = await createCursorScene(element)
})

onBeforeUnmount(() => {
    cleanup?.()
    cleanup = null
})
</script>
