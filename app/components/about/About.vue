<template>
    <section ref="rootEl" class="about-section mb-16 md:mb-24 max-w-4xl">
        <SectionHeading :title="t('about.title')" class="mb-6" data-about-reveal />

        <div class="about-text grid grid-cols-1 gap-4 md:grid-cols-2">
            <!-- Лид: первый абзац разбит на крупный тезис и описание -->
            <div v-if="leadSegments.length" data-about-reveal
                class="about-block about-lead relative overflow-hidden rounded-2xl border border-neutral-800/60 bg-neutral-900/25 p-5 md:col-span-2 md:p-6">
                <span class="about-lead-line pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-red-500"
                    aria-hidden="true" />
                <span class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(239,68,68,0.08),transparent_42%)]"
                    aria-hidden="true" />

                <div class="relative z-10">
                    <p class="text-pretty text-[0.9rem] leading-[1.6] text-neutral-300 md:text-base">
                        <span class="font-sans text-[1.15rem] font-bold leading-[1.3] text-white md:text-[1.45rem]">{{ leadHeading }}</span><RichText :segments="leadSegments" />
                    </p>
                </div>
            </div>

            <div v-for="(para, i) in cardParagraphs" :key="i + 1" data-about-reveal
                :style="{ '--about-delay': `${120 + i * 75}ms` }"
                class="about-block about-card rounded-2xl border border-neutral-800/60 bg-neutral-900/25 p-4 md:p-5">
                <h3 class="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-red-500">
                    {{ sectionTitles[i] }}
                </h3>
                <p class="text-pretty text-[14px] md:text-[15px] leading-relaxed text-neutral-300">
                    <RichText :segments="para" />
                </p>
            </div>

            <div data-about-reveal :style="{ '--about-delay': `${120 + cardParagraphs.length * 75}ms` }"
                class="about-block about-card rounded-2xl border border-neutral-800/60 bg-neutral-900/25 p-4 md:p-5">
                <h3 class="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-red-500">
                    {{ about.integrations.title[locale] }}
                </h3>
                <p class="text-pretty text-[14px] md:text-[15px] leading-relaxed text-neutral-300">
                    <RichText :segments="integrationSegments" />
                </p>
            </div>
        </div>

        <blockquote data-about-reveal
            class="about-quote relative mt-8 rounded-2xl border border-red-950/60 bg-linear-to-br from-red-950/15 via-neutral-950 to-neutral-950 p-5 md:p-6">
            <span class="about-quote-line absolute left-0 top-5 bottom-5 w-px bg-red-600/60" aria-hidden="true" />
            <p class="text-pretty text-neutral-300 text-sm md:text-[15px] leading-relaxed">
                <RichText :segments="approach" />
            </p>
        </blockquote>

        <div class="mt-10">
            <h3 data-about-reveal
                class="about-focus-title font-mono text-red-500 text-xs uppercase tracking-[0.25em] mb-4">
                {{ t('about.focusTitle') }}
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div v-for="(item, i) in about.focus" :key="i" data-about-reveal
                    :style="{ '--about-delay': `${i * 50}ms` }"
                    class="focus-card group rounded-2xl border border-neutral-800/80 bg-neutral-900/40 p-4">
                    <div class="flex items-center gap-3">
                        <span
                            class="focus-icon grid size-8 place-items-center rounded-lg border border-red-900/50 bg-red-950/30 text-red-400">
                            <FocusIcon :name="item.icon" class="size-4" />
                        </span>
                        <h4 class="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-200">
                            {{ item.title[locale] }}
                        </h4>
                    </div>
                    <p class="mt-3 text-[13px] leading-relaxed text-neutral-300">
                        {{ item.text[locale] }}
                    </p>
                </div>
            </div>
        </div>
    </section>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { content } from '@/data/content'
import { aboutHighlights } from '@/data/aboutHighlights'
import FocusIcon from './FocusIcon.vue'
import SectionHeading from '@/components/shared/SectionHeading.vue'
import RichText from '@/components/shared/RichText.vue'

const { t, locale } = useI18n()
const { parse } = useRichText()

const about = content.about
const rootEl = ref<HTMLElement | null>(null)

let observer: IntersectionObserver | null = null
let fallbackTimer = 0
let animatingTimer = 0

function markAnimating() {
    const root = rootEl.value
    if (!root) return

    root.setAttribute('data-about-animating', 'true')
    window.clearTimeout(animatingTimer)
    animatingTimer = window.setTimeout(() => {
        root.removeAttribute('data-about-animating')
    }, 1200)
}

function revealTarget(target: Element) {
    if (target.getAttribute('data-revealed') === 'true') return
    target.setAttribute('data-revealed', 'true')
    observer?.unobserve(target)
}

function revealAll(animate = true) {
    const root = rootEl.value
    if (!root) return

    if (animate) markAnimating()
    root.querySelectorAll('[data-about-reveal]').forEach(revealTarget)
    observer?.disconnect()
    observer = null
}

const cardParagraphs = computed(() => parse(about.p1[locale.value], aboutHighlights).slice(1))

const leadHeading = computed(() => locale.value === 'en'
    ? "I'm a web developer"
    : 'Я веб-разработчик')

const leadSegments = computed(() => {
    const firstParagraph = (about.p1[locale.value].split('\n\n')[0] ?? '').trim()
    const heading = leadHeading.value
    const body = firstParagraph.startsWith(heading)
        ? firstParagraph.slice(heading.length)
        : firstParagraph

    return parse(body, aboutHighlights).flat()
})

const approach = computed(() =>
    parse(about.p2[locale.value], aboutHighlights)
        .flatMap((paragraph, index) => index === 0 ? paragraph : [{ text: ' ' }, ...paragraph])
)

const sectionTitles = computed(() => about.sectionTitles[locale.value === 'en' ? 'en' : 'ru'])
const integrationSegments = computed(() =>
    parse(about.integrations.text[locale.value], aboutHighlights).flat()
)

onMounted(() => {
    const root = rootEl.value
    if (!root) return

    const targets = Array.from(root.querySelectorAll('[data-about-reveal]'))
    if (!targets.length) return

    const reduceMotion = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
        revealAll(false)
        return
    }

    let observerResponded = false

    try {
        observer = new IntersectionObserver(entries => {
            observerResponded = true
            let revealed = false

            entries.forEach(entry => {
                if (!entry.isIntersecting) return
                revealTarget(entry.target)
                revealed = true
            })

            if (revealed) markAnimating()
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -6% 0px',
        })

        targets.forEach(target => observer?.observe(target))
    } catch {
        revealAll(false)
        return
    }

    fallbackTimer = window.setTimeout(() => {
        if (!observerResponded) revealAll()
    }, 1500)
})

onBeforeUnmount(() => {
    window.clearTimeout(fallbackTimer)
    window.clearTimeout(animatingTimer)
    observer?.disconnect()
    observer = null
})
</script>

<style scoped>
.about-section :deep(.section-heading[data-about-reveal] > span) {
    transform: scaleX(1);
    transform-origin: left center;
    transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1);
}

.about-section :deep(.section-heading[data-about-reveal] h2) {
    transform: translateX(0);
    transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1) 80ms;
}

.js .about-section :deep(.section-heading[data-about-reveal]:not([data-revealed="true"]) > span) {
    transform: scaleX(0);
}

.js .about-section :deep(.section-heading[data-about-reveal]:not([data-revealed="true"]) h2) {
    transform: translateX(-10px);
}

.about-lead {
    transform: translateY(0);
    clip-path: inset(0 0 0 0);
    transition:
        transform 500ms cubic-bezier(0.22, 1, 0.36, 1),
        clip-path 500ms cubic-bezier(0.22, 1, 0.36, 1);
}

.about-lead-line {
    transform: scaleY(1);
    transform-origin: top center;
    transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
}

.js .about-lead:not([data-revealed="true"]) {
    transform: translateY(14px);
    clip-path: inset(0 0 10% 0);
}

.js .about-lead:not([data-revealed="true"]) .about-lead-line {
    transform: scaleY(0);
}

.about-card {
    transform: translateY(0);
    transition:
        transform 500ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 250ms ease;
    transition-delay: var(--about-delay, 0ms);
}

.js .about-card:not([data-revealed="true"]) {
    transform: translateY(16px);
}

.about-quote {
    transform: translateX(0);
    transition: transform 550ms cubic-bezier(0.22, 1, 0.36, 1);
}

.about-quote-line {
    transform: scaleY(1);
    transform-origin: top center;
    transition: transform 550ms cubic-bezier(0.22, 1, 0.36, 1);
}

.js .about-quote:not([data-revealed="true"]) {
    transform: translateX(-14px);
}

.js .about-quote:not([data-revealed="true"]) .about-quote-line {
    transform: scaleY(0);
}

.about-focus-title {
    transform: translateY(0);
    transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1);
}

.js .about-focus-title:not([data-revealed="true"]) {
    transform: translateY(10px);
}

.focus-card {
    transform: scale(1) translateY(0);
    transition:
        transform 450ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 250ms ease;
    transition-delay: var(--about-delay, 0ms);
}

.js .focus-card:not([data-revealed="true"]) {
    transform: scale(0.97) translateY(12px);
}

.focus-icon {
    transform: scale(1) rotate(0deg);
    transition:
        transform 300ms cubic-bezier(0.22, 1, 0.36, 1),
        color 200ms ease;
}

@media (hover: hover) and (pointer: fine) {
    .about-card[data-revealed="true"]:hover {
        transform: translateY(-2px);
        border-color: rgb(159 7 18 / 0.6);
        transition-delay: 0ms;
    }

    .focus-card[data-revealed="true"]:hover {
        transform: translateY(-2px);
        border-color: rgb(159 7 18 / 0.6);
        transition-delay: 0ms;
    }

    .focus-card[data-revealed="true"]:hover .focus-icon {
        transform: scale(1.12) rotate(4deg);
        color: #ffa2a2;
    }
}

.about-section[data-about-animating="true"] .about-lead {
    will-change: transform, clip-path;
}

.about-section[data-about-animating="true"] .about-quote,
.about-section[data-about-animating="true"] .about-lead-line,
.about-section[data-about-animating="true"] .about-quote-line,
.about-section[data-about-animating="true"] .about-card,
.about-section[data-about-animating="true"] .about-focus-title,
.about-section[data-about-animating="true"] .focus-card {
    will-change: transform;
}

.about-section[data-about-animating="true"] :deep(.section-heading > span),
.about-section[data-about-animating="true"] :deep(.section-heading h2) {
    will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
    .about-section :deep(.section-heading > span),
    .about-section :deep(.section-heading h2),
    .about-lead,
    .about-lead-line,
    .about-card,
    .about-quote,
    .about-quote-line,
    .about-focus-title,
    .focus-card,
    .focus-icon {
        transform: none !important;
        clip-path: none !important;
        transition: none !important;
        will-change: auto !important;
    }
}
</style>
