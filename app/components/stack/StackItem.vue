<template>
    <div class="stack-item group">
        <div class="relative mb-3 w-fit pb-1.5">
            <h3
                class="font-mono text-red-500 text-[10px] md:text-[11px] uppercase tracking-[0.22em] transition-colors duration-300">
                {{ item.label[locale] }}
            </h3>
            <span aria-hidden="true"
                class="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.9)] transition-transform duration-300 ease-out group-hover:scale-x-100" />
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
            <TechBadge v-for="tech in item.items" :key="tech.name" :name="tech.name" :icon="tech.icon" size="md" />
        </div>
    </div>
</template>

<script lang="ts" setup>
import TechBadge from '../shared/TechBadge.vue'

const { locale } = useI18n()

defineProps<{
    item: {
        key: string
        label: { ru: string; en: string }
        items: { name: string; icon: string }[]
    }
}>()
</script>
