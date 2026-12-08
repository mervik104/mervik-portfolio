<template>
    <a :href="href" :target="isExternal ? '_blank' : undefined" :rel="isExternal ? 'noopener noreferrer' : undefined"
        class="contact-link spotlight group flex items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-red-700/60 hover:bg-neutral-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
        @pointermove="moveSpotlight">
        <span ref="innerEl" class="relative z-10 flex min-w-0 w-full items-center gap-3">
            <span
                class="grid size-9 shrink-0 place-items-center rounded-lg border border-red-900/40 bg-red-950/25 text-red-400 transition-colors duration-300 group-hover:border-red-700/60 group-hover:text-red-300">
                <component :is="icon" class="size-4" />
            </span>
            <span class="min-w-0 flex-1 truncate text-sm text-neutral-300 transition-colors duration-200 group-hover:text-white md:text-[15px]">
                {{ text }}
            </span>
            <span
                class="font-mono text-[10px] text-neutral-400 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-red-400"
                aria-hidden="true">↗</span>
        </span>
    </a>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { moveSpotlight } from '@/utils/spotlight'

const props = defineProps<{
    href: string
    text: string
    icon: Component
}>()

const isExternal = computed(() => /^https?:/i.test(props.href))

const innerEl = ref<HTMLElement | null>(null)
useMagnetic(innerEl, 0.22)
</script>
