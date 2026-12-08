<template>
    <div class="section-heading flex items-center gap-4">
        <span class="h-px w-10 bg-red-600 shrink-0" />
        <h2 :class="titleClass">{{ title }}</h2>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
    title: string
    size?: 'default' | 'large'
}>(), {
    size: 'default',
})

const titleClass = computed(() => props.size === 'large'
    ? 'font-display text-3xl md:text-5xl lg:text-6xl leading-none tracking-widest uppercase text-neutral-100'
    : 'font-display text-xl md:text-2xl tracking-widest uppercase text-neutral-200')
</script>
