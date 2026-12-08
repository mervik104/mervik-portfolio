<template>
    <section ref="rootEl" data-gsap-pending class="mb-16 md:mb-24 max-w-4xl">
        <SectionHeading :title="t('about.title')" class="mb-6" data-about-fade />

        <div ref="textEl" :key="locale" class="about-text grid grid-cols-1 gap-4 md:grid-cols-2">
            <!-- Лид: первый абзац разбит на крупный тезис и описание -->
            <div v-if="leadSegments.length"
                class="about-block about-lead relative overflow-hidden rounded-2xl border border-neutral-800/60 border-l-[3px] border-l-red-500 bg-neutral-900/25 p-5 md:col-span-2 md:p-6">
                <span class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(239,68,68,0.08),transparent_42%)]"
                    aria-hidden="true" />

                <div class="relative z-10">
                    <p class="text-pretty text-[0.9rem] leading-[1.6] text-neutral-400 md:text-base">
                        <span class="font-sans text-[1.15rem] font-bold leading-[1.3] text-white md:text-[1.45rem]">{{ leadHeading }}</span><RichText :segments="leadSegments" />
                    </p>
                </div>
            </div>

            <div v-for="(para, i) in cardParagraphs" :key="i + 1"
                class="about-block rounded-2xl border border-neutral-800/60 bg-neutral-900/25 p-4 md:p-5">
                <h3 class="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-red-500">
                    {{ sectionTitles[i] }}
                </h3>
                <p class="text-pretty text-[14px] md:text-[15px] leading-relaxed text-neutral-300">
                    <RichText :segments="para" />
                </p>
            </div>

            <div class="about-block rounded-2xl border border-neutral-800/60 bg-neutral-900/25 p-4 md:p-5">
                <h3 class="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-red-500">
                    {{ about.integrations.title[locale] }}
                </h3>
                <p class="text-pretty text-[14px] md:text-[15px] leading-relaxed text-neutral-300">
                    <RichText :segments="integrationSegments" />
                </p>
            </div>
        </div>

        <blockquote data-about-fade
            class="relative mt-8 rounded-2xl border border-red-950/60 bg-linear-to-br from-red-950/15 via-neutral-950 to-neutral-950 p-5 md:p-6">
            <span class="absolute left-0 top-5 bottom-5 w-px bg-red-600/60" aria-hidden="true" />
            <p class="text-pretty text-neutral-300 text-sm md:text-[15px] leading-relaxed">
                <RichText :segments="approach" />
            </p>
        </blockquote>

        <div class="mt-10">
            <h3 class="font-mono text-red-500 text-xs uppercase tracking-[0.25em] mb-4" data-about-fade>
                {{ t('about.focusTitle') }}
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div v-for="(item, i) in about.focus" :key="i" data-about-fade
                    class="group rounded-2xl border border-neutral-800/80 bg-neutral-900/40 p-4 transition-colors duration-300 hover:border-red-800/60 hover:bg-neutral-900/70">
                    <div class="flex items-center gap-3">
                        <span
                            class="grid size-8 place-items-center rounded-lg border border-red-900/50 bg-red-950/30 text-red-400 transition-colors group-hover:text-red-300">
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
import { ref } from 'vue'
import { content } from '@/data/content'
import { aboutHighlights } from '@/data/aboutHighlights'
import FocusIcon from './FocusIcon.vue'
import SectionHeading from '@/components/shared/SectionHeading.vue'
import RichText from '@/components/shared/RichText.vue'
import { useGsapScene } from '@/composables/useGsapScene'
import { createAboutScene } from '@/animations/about'

const { t, locale } = useI18n()
const { parse } = useRichText()

const about = content.about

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

const rootEl = ref<HTMLElement | null>(null)
const textEl = ref<HTMLElement | null>(null)

const scene = createAboutScene({ root: rootEl, text: textEl })

useGsapScene({ root: rootEl, scene, rebuildOnLocale: true })
</script>
