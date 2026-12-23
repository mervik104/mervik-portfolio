<template>
    <div v-if="active" class="hero-curtain" :class="{ 'is-leaving': leaving }" aria-hidden="true">
        <div class="hero-curtain__content">
            <span class="hero-curtain__brand">MERVIK</span>
            <span class="hero-curtain__line">
                <span class="hero-curtain__line-fill" />
            </span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { prefersReducedMotion } from '@/composables/useMotion'

const LEAVE_MS = 200
const TIMEOUT_MS = 400

const active = ref(true)
const leaving = ref(false)

let disposed = false
let leaveTimer = 0
let timeoutTimer = 0
let heroReady = false
let backgroundReady = false
let started = false

function tryFinish() {
    if (heroReady && backgroundReady) finish()
}

function finish() {
    if (disposed || leaving.value || !active.value) return

    leaving.value = true
    started = true
    document.documentElement.setAttribute('data-hero-started', 'true')
    window.dispatchEvent(new CustomEvent('mervik:hero-start'))

    leaveTimer = window.setTimeout(() => {
        active.value = false
    }, LEAVE_MS)
}

function onHeroReady() {
    heroReady = true
    tryFinish()
}

function onBackgroundReady() {
    backgroundReady = true
    tryFinish()
}

onMounted(async () => {
    const html = document.documentElement

    if (
        prefersReducedMotion() ||
        html.hasAttribute('data-hero-started') ||
        html.classList.contains('intro-pending') ||
        html.classList.contains('hero-curtain-done')
    ) {
        active.value = false
        return
    }

    heroReady = html.hasAttribute('data-hero-ready')
    backgroundReady = html.hasAttribute('data-bg-ready')

    window.addEventListener('mervik:hero-ready', onHeroReady)
    window.addEventListener('mervik:bg-ready', onBackgroundReady)

    await nextTick()

    if (disposed) return

    heroReady = heroReady || html.hasAttribute('data-hero-ready')
    backgroundReady = backgroundReady || html.hasAttribute('data-bg-ready')

    if (html.hasAttribute('data-hero-started')) {
        finish()
        return
    }

    if (heroReady && backgroundReady) {
        finish()
        return
    }

    timeoutTimer = window.setTimeout(() => {
        if (!started) finish()
    }, TIMEOUT_MS)
})

onBeforeUnmount(() => {
    disposed = true
    window.clearTimeout(leaveTimer)
    window.clearTimeout(timeoutTimer)
    window.removeEventListener('mervik:hero-ready', onHeroReady)
    window.removeEventListener('mervik:bg-ready', onBackgroundReady)
})
</script>

<style scoped>
.hero-curtain__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
}

.hero-curtain__brand {
    padding-left: 0.28em;
    color: #f5f5f5;
    font-family: var(--font-display);
    font-size: 1.35rem;
    letter-spacing: 0.28em;
    line-height: 1;
}

.hero-curtain__line {
    width: 116px;
    height: 1px;
    overflow: hidden;
    background-color: rgba(239, 68, 68, 0.2);
}

.hero-curtain__line-fill {
    display: block;
    width: 100%;
    height: 100%;
    background-color: #f87171;
    transform-origin: left center;
    animation: hero-curtain-progress 1.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes hero-curtain-progress {
    0%,
    100% {
        opacity: 0.55;
        transform: scaleX(0.25);
    }

    50% {
        opacity: 1;
        transform: scaleX(1);
    }
}

@media (prefers-reduced-motion: reduce) {
    .hero-curtain__line-fill {
        animation: none;
        opacity: 1;
        transform: scaleX(1);
    }
}
</style>
