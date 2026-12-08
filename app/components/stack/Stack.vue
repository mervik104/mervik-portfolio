<template>
    <section ref="rootEl" data-gsap-pending class="mb-16 md:mb-24">
        <SectionHeading :title="t('stack.title')" class="mb-8 md:mb-10" data-stack-fade />

        <div ref="gridEl" class="flex flex-col gap-7">
            <StackItem v-for="item in stack" :key="item.key" :item="item" />
        </div>
    </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { stack } from '@/data/stack';
import StackItem from './StackItem.vue'
import SectionHeading from '@/components/shared/SectionHeading.vue'
import { useGsapScene } from '@/composables/useGsapScene'
import { createStackScene } from '@/animations/stack'

const { t } = useI18n()

const rootEl = ref<HTMLElement | null>(null)
const gridEl = ref<HTMLElement | null>(null)

const scene = createStackScene({ root: rootEl, grid: gridEl })

useGsapScene({ root: rootEl, scene })
</script>
