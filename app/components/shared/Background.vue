<template>
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <BackgroundCode />
        <div ref="leftHost" class="particles-gutter particles-gutter--left opacity-90 brightness-[1.2]"
            aria-hidden="true" />
        <div ref="rightHost" class="particles-gutter particles-gutter--right opacity-90 brightness-[1.2]"
            aria-hidden="true" />
    </div>
</template>

<script setup lang="ts">
import BackgroundCode from './BackgroundCode.vue'

const leftHost = ref<HTMLElement | null>(null)
const rightHost = ref<HTMLElement | null>(null)

useParticles(leftHost, rightHost)
</script>

<style scoped>
.particles-gutter {
    position: absolute;
    top: 0;
    bottom: 0;
    width: max(0px, calc((100% - 1024px) / 2));
    overflow: hidden;
    pointer-events: none;
}

.particles-gutter--left {
    left: 0;
}

.particles-gutter--right {
    right: 0;
}
</style>
