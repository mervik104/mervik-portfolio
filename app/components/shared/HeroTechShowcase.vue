<template>
    <div class="hero-tech" :class="{ 'hero-tech--static': staticMode }">
        <div class="hero-tech__glow" aria-hidden="true" />

        <div ref="cloudEl" class="hero-tech__cloud">
            <svg data-lines class="hero-tech__lines" aria-hidden="true" />

            <div v-for="(tech, index) in techs" :key="tech.name" class="hero-tech__bubble" :data-bubble="index"
                :style="{ '--bubble-color': tech.color }">
                <span class="hero-tech__shell" aria-hidden="true" />
                <img :src="iconSources[tech.icon] || EMPTY_SRC" :alt="tech.name" class="hero-tech__logo" width="64"
                    height="64" draggable="false" />
                <span class="hero-tech__tooltip">{{ tech.name }}</span>
            </div>
        </div>

        <p class="sr-only">{{ t('hero.techStack') }}: {{ techNames }}</p>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { HERO_TECH, type HeroTech } from '@/data/heroTech'
import { iconPath } from '@/utils/iconPath'
import { stripSvgBackground, svgToDataUrl } from '@/utils/iconSvg'
import { createHeroTechCloud, type HeroTechCloud } from '@/animations/heroTech'
import { canUsePointerEffects, prefersReducedMotion } from '@/composables/useMotion'

const { t } = useI18n()

const EMPTY_SRC = 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221%22 height=%221%22/%3E'

const techs = HERO_TECH
const techNames = computed(() => techs.map(tech => tech.name).join(', '))
const cloudEl = ref<HTMLElement | null>(null)
const iconSources = reactive<Record<string, string>>({})
const staticMode = ref(false)

let cloud: HeroTechCloud | null = null
let disposed = false

async function loadIcon(tech: HeroTech) {
    if (iconSources[tech.icon]) return

    try {
        const response = await fetch(iconPath(tech.icon))
        if (!response.ok) throw new Error('icon')

        let svg = stripSvgBackground(await response.text())

        if (tech.white) {
            svg = svg
                .replace(/fill="#0f0f0f"/gi, 'fill="#ffffff"')
                .replace(/fill="#000000"/gi, 'fill="#ffffff"')
                .replace(/fill="#000"/gi, 'fill="#ffffff"')
        }

        iconSources[tech.icon] = svgToDataUrl(svg)
    } catch {
        iconSources[tech.icon] = iconPath(tech.icon)
    }
}

onMounted(async () => {
    techs.forEach(tech => {
        void loadIcon(tech)
    })

    if (!cloudEl.value) return

    const reduced = prefersReducedMotion()
    const cores = navigator.hardwareConcurrency || 8
    const weakDevice = cores <= 2

    staticMode.value = reduced || weakDevice

    const created = await createHeroTechCloud(cloudEl.value, techs, {
        animate: !staticMode.value,
        interactive: canUsePointerEffects() && !weakDevice,
    })

    if (disposed) {
        created?.destroy()
        return
    }

    cloud = created
})

onBeforeUnmount(() => {
    disposed = true
    cloud?.destroy()
    cloud = null
})
</script>

<style scoped>
.hero-tech {
    position: relative;
    width: 100%;
    min-height: 280px;
    aspect-ratio: 1;
    perspective: 900px;
}

.hero-tech__glow {
    position: absolute;
    inset: 12%;
    border-radius: 999px;
    background: radial-gradient(
        circle,
        rgba(239, 68, 68, 0.26),
        rgba(239, 68, 68, 0.05) 52%,
        transparent 72%
    );
    filter: blur(26px);
    opacity: 0.9;
    pointer-events: none;
}

.hero-tech__cloud {
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
    will-change: transform;
}

.hero-tech__lines {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    transform: translateZ(-30px);
}

.hero-tech__lines :deep(line) {
    stroke: rgba(239, 68, 68, 0.3);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
    transition:
        stroke 0.2s ease,
        stroke-width 0.2s ease;
}

.hero-tech__lines :deep(line.is-active) {
    stroke: rgba(248, 113, 113, 0.95);
    stroke-width: 1.6;
}

.hero-tech__bubble {
    position: absolute;
    top: 0;
    left: 0;
    display: grid;
    place-items: center;
    transform-style: preserve-3d;
    backface-visibility: hidden;
    will-change: transform;
}

.hero-tech__shell {
    position: absolute;
    inset: 0;
    border: 1px solid color-mix(in srgb, var(--bubble-color) 55%, transparent);
    border-radius: 999px;
    background:
        radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.22), transparent 30%),
        radial-gradient(circle at 68% 78%, color-mix(in srgb, var(--bubble-color) 14%, transparent), transparent 60%),
        rgba(255, 255, 255, 0.012);
    box-shadow:
        0 0 24px color-mix(in srgb, var(--bubble-color) 34%, transparent),
        inset 0 0 18px rgba(255, 255, 255, 0.045);
    transition:
        transform 0.25s ease,
        border-color 0.25s ease,
        box-shadow 0.25s ease;
    pointer-events: none;
}

.hero-tech__logo {
    position: relative;
    z-index: 1;
    width: 74%;
    height: 74%;
    object-fit: contain;
    pointer-events: none;
    user-select: none;
    filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.35));
    backface-visibility: hidden;
    will-change: transform;
    transition: transform 0.25s ease;
}

.hero-tech__tooltip {
    position: absolute;
    top: calc(100% + 6px);
    left: 50%;
    z-index: 3;
    padding: 3px 7px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 6px;
    background: rgba(10, 10, 10, 0.92);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
    color: #e5e5e5;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transform: translate(-50%, 4px);
    transition:
        opacity 0.18s ease,
        transform 0.18s ease;
}

@media (hover: hover) and (pointer: fine) {
    .hero-tech:not(.hero-tech--static) .hero-tech__bubble.is-hovered .hero-tech__shell {
        transform: scale(1.18);
        border-color: color-mix(in srgb, var(--bubble-color) 90%, transparent);
        box-shadow:
            0 0 44px color-mix(in srgb, var(--bubble-color) 70%, transparent),
            inset 0 0 22px rgba(255, 255, 255, 0.1);
    }

    .hero-tech:not(.hero-tech--static) .hero-tech__bubble.is-hovered .hero-tech__logo {
        animation: hero-tech-logo-pulse 1.2s ease-in-out infinite;
    }

    .hero-tech:not(.hero-tech--static) .hero-tech__bubble.is-hovered .hero-tech__tooltip {
        opacity: 1;
        transform: translate(-50%, 0);
    }
}

.hero-tech--static .hero-tech__shell,
.hero-tech--static .hero-tech__logo,
.hero-tech--static .hero-tech__tooltip {
    transition: none;
}

@media (prefers-reduced-motion: reduce) {
    .hero-tech__shell,
    .hero-tech__logo,
    .hero-tech__tooltip {
        transition: none;
    }

    .hero-tech__bubble.is-hovered .hero-tech__logo {
        animation: none;
    }
}

@keyframes hero-tech-logo-pulse {
    0%,
    100% {
        transform: scale(1.04);
    }

    50% {
        transform: scale(1.11);
    }
}
</style>
