<template>
    <span>
        <template v-for="(seg, index) in segments" :key="index">
            <a v-if="seg.href" :href="seg.href" :class="seg.class" target="_blank"
                rel="noopener noreferrer">{{ seg.text }}</a>
            <span v-else-if="seg.class" :class="seg.class">{{ seg.text }}</span>
            <template v-else>{{ seg.text }}</template>
        </template>
    </span>
</template>

<script setup lang="ts">
import type { HighlightToken } from '@/composables/useRichText'

defineProps<{
    segments: HighlightToken[]
}>()
</script>
