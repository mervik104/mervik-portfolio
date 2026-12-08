<template>
    <section ref="rootEl" class="grow">
        <SectionHeading :title="t('projects.title')" class="mb-8 md:mb-10" data-gsap-pending />

        <div ref="gridEl" data-gsap-pending class="grid grid-cols-1 items-stretch gap-5 [overflow-anchor:none] md:grid-cols-2">
            <ExperienceCard v-for="(item, i) in displayProjects" :key="item.slug" :item="item"
                :stable-index="stableIndexBySlug.get(item.slug) ?? i"
                :expanded="expandedSlug === item.slug"
                :wide="isDesktop && expandedSlug === item.slug"
                :class="{ 'md:col-span-2': isDesktop && expandedSlug === item.slug }" @toggle="toggleCard(item)"
                @open-shot="openShot" />
        </div>

        <!-- Education -->
        <div v-if="education" class="mt-10 reveal">
            <h3 class="font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400 mb-3">
                {{ t('projects.educationNote') }}
            </h3>

            <div class="rounded-2xl border border-neutral-800/80 bg-neutral-900/40 transition-colors"
                :class="educationOpen ? 'border-red-900/50' : ''">
                <button type="button" :aria-expanded="educationOpen" aria-controls="education-panel"
                    class="flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600 md:p-5"
                    @click="educationOpen = !educationOpen">
                    <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-red-500">
                        {{ education.period[locale] }}
                    </span>
                    <span class="font-display text-xl tracking-wide text-neutral-200">
                        {{ education.company[locale] }}
                    </span>
                    <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                        {{ education.role[locale] }}
                    </span>
                    <span
                        class="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-red-400">
                        {{ educationOpen ? t('experience.showLess') : t('experience.showMore') }}
                        <ChevronDownIcon
                            class="size-4 transition-transform duration-300"
                            :class="educationOpen ? 'rotate-180' : 'rotate-0'" />
                    </span>
                </button>

                <div id="education-panel"
                    class="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
                    :class="educationOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'">
                    <div class="overflow-hidden">
                        <p class="border-t border-neutral-800/70 p-4 text-[13px] leading-relaxed text-neutral-300 md:p-5">
                            {{ education.description[locale] }}
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <ProjectLightbox :open="lightboxOpen" :images="lightboxImages" :index="lightboxIndex" :title="lightboxTitle"
            @close="lightboxOpen = false" @update:index="lightboxIndex = $event" />
    </section>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref } from 'vue'
import { experience } from '@/data/experience'
import type { Experience } from '@/data/experience'
import { getProjectImages } from '@/utils/projectImages'
import ExperienceCard from './ExperienceCard.vue'
import ProjectLightbox from './ProjectLightbox.vue'
import ChevronDownIcon from '../icons/ChevronDownIcon.vue'
import SectionHeading from '@/components/shared/SectionHeading.vue'
import { useGsapScene } from '@/composables/useGsapScene'
import { createProjectsScene } from '@/animations/projects'

const { t, locale } = useI18n()
const isDesktop = useMediaQuery('(min-width: 768px)')

const rootEl = ref<HTMLElement | null>(null)
const gridEl = ref<HTMLElement | null>(null)
const expandedSlug = ref<string | null>(null)
const educationOpen = ref(false)

let transitionRunning = false

type ViewTransitionLike = { finished: Promise<void> }

type DocumentWithViewTransition = Document & {
    startViewTransition?: (callback: () => Promise<void> | void) => ViewTransitionLike
}

function cardBySlug(slug: string | null) {
    if (!slug) return

    const grid = gridEl.value
    if (!grid) return

    return Array.from(grid.children).find(
        child => (child as HTMLElement).dataset.project === slug
    ) as HTMLElement | undefined
}

function compensateViewport(card: HTMLElement | undefined, beforeTop: number) {
    if (!card) return

    const afterTop = card.getBoundingClientRect().top
    const deltaY = afterTop - beforeTop

    if (Math.abs(deltaY) >= 0.5) {
        window.scrollBy({ top: deltaY, left: 0, behavior: 'instant' })
    }

    // If the expanded card ended up above the safe top edge, ease it back.
    const currentTop = card.getBoundingClientRect().top
    if (currentTop < 24) {
        window.scrollBy({ top: currentTop - 24, left: 0, behavior: 'instant' })
    }
}

async function applyExpansion(nextSlug: string | null) {
    const card = cardBySlug(nextSlug ?? expandedSlug.value)
    const beforeTop = card?.getBoundingClientRect().top ?? 0

    expandedSlug.value = nextSlug
    await nextTick()

    compensateViewport(card, beforeTop)
}

function toggleCard(item: Experience) {
    if (transitionRunning) return

    const nextSlug = expandedSlug.value === item.slug ? null : item.slug

    if (typeof document === 'undefined') {
        expandedSlug.value = nextSlug
        return
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc = document as DocumentWithViewTransition

    if (reduceMotion || !isDesktop.value) {
        void applyExpansion(nextSlug)
        return
    }

    if (doc.startViewTransition) {
        transitionRunning = true
        document.documentElement.classList.add('vt-active')

        try {
            const transition = doc.startViewTransition(async () => {
                await applyExpansion(nextSlug)
            })

            transition.finished.finally(() => {
                document.documentElement.classList.remove('vt-active')
                transitionRunning = false
            })
        } catch {
            document.documentElement.classList.remove('vt-active')
            transitionRunning = false
            void applyExpansion(nextSlug)
        }

        return
    }

    void flipFallback(nextSlug)
}

// Browsers without the View Transitions API still get a smooth FLIP reflow.
async function flipFallback(nextSlug: string | null) {
    const grid = gridEl.value
    const card = cardBySlug(nextSlug ?? expandedSlug.value)

    if (!grid || !card) {
        void applyExpansion(nextSlug)
        return
    }

    transitionRunning = true
    const beforeTop = card.getBoundingClientRect().top
    const cards = Array.from(grid.children) as HTMLElement[]
    const before = new Map(cards.map(el => [el, el.getBoundingClientRect()]))

    expandedSlug.value = nextSlug
    await nextTick()

    // Compensate before measuring FLIP deltas so the clicked card stays put
    // and the animations start from the final viewport position.
    compensateViewport(card, beforeTop)

    const animations: Animation[] = []

    cards.forEach(el => {
        const oldRect = before.get(el)
        if (!oldRect) return

        const newRect = el.getBoundingClientRect()
        const dx = oldRect.left - newRect.left
        const dy = oldRect.top - newRect.top
        const sx = oldRect.width / newRect.width
        const sy = oldRect.height / newRect.height

        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return

        const previousOrigin = el.style.transformOrigin
        el.style.transformOrigin = 'top left'

        const animation = el.animate(
            [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: 'none' }],
            { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        )

        animations.push(animation)
        animation.finished.catch(() => {}).finally(() => {
            el.style.transformOrigin = previousOrigin
            el.style.removeProperty('transform')
            el.style.removeProperty('opacity')
            el.style.removeProperty('width')
            el.style.removeProperty('height')
            el.style.removeProperty('position')
        })
    })

    await Promise.all(animations.map(animation => animation.finished.catch(() => {})))
    transitionRunning = false
}

const projects = computed(() => experience.filter(item => item.status !== 'education'))
const education = computed(() => experience.find(item => item.status === 'education'))

const stableIndexBySlug = computed(() => new Map(projects.value.map((item, i) => [item.slug, i])))

// Keep the expanded card in its original row: if it sits in the second
// column, move it to the start of the row so it can span both columns
// without leaving an empty cell behind.
const displayProjects = computed(() => {
    const base = projects.value
    const slug = expandedSlug.value
    if (!slug || !isDesktop.value) return base

    const index = base.findIndex(item => item.slug === slug)
    if (index <= 0 || index % 2 === 0) return base

    const ordered = [...base]
    const current = ordered[index]
    const previous = ordered[index - 1]
    if (!current || !previous) return base

    ordered[index - 1] = current
    ordered[index] = previous
    return ordered
})

const lightboxOpen = ref(false)
const lightboxImages = ref<string[]>([])
const lightboxIndex = ref(0)
const lightboxTitle = ref('')

function openShot(item: Experience, index: number) {
    const images = getProjectImages(item)
    if (!images.length) return
    lightboxImages.value = images
    lightboxIndex.value = Math.min(Math.max(index, 0), images.length - 1)
    lightboxTitle.value = item.company[locale.value]
    lightboxOpen.value = true
}

/* -------------------------------------------------------------------------- */
/* Появление сетки проектов                                                   */
/* -------------------------------------------------------------------------- */

const scene = createProjectsScene({ root: rootEl, grid: gridEl })

useGsapScene({ root: rootEl, scene })
</script>
