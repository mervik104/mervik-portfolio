<template>
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <BackgroundCode />
        <div ref="particlesHost" class="absolute inset-0 opacity-90 brightness-[1.2]" />
    </div>
</template>

<script setup lang="ts">
import BackgroundCode from './BackgroundCode.vue'

const particlesHost = ref<HTMLElement | null>(null)

useParticles(particlesHost)
</script>
