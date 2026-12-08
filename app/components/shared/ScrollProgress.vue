<template>
    <div ref="rootEl" class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] opacity-0"
        aria-hidden="true">
        <div ref="barEl"
            class="h-full w-full origin-left scale-x-0 bg-linear-to-r from-red-600 via-red-500 to-red-400 shadow-[0_0_12px_rgba(239,68,68,0.75)]" />
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { prefersReducedMotion } from '@/composables/useMotion'
import { createScrollProgressScene } from '@/animations/scrollProgress'

const rootEl = ref<HTMLElement | null>(null)
const barEl = ref<HTMLElement | null>(null)

const scene = createScrollProgressScene({ root: rootEl, bar: barEl })

onMounted(() => {
    if (prefersReducedMotion()) return
    void scene.build()
})

onBeforeUnmount(() => {
    scene.destroy()
})
</script>
