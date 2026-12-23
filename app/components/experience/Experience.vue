<template>
    <section ref="rootEl" class="grow">
        <SectionHeading :title="t('projects.title')" class="mb-8 md:mb-10" />

        <div ref="gridEl" class="grid grid-cols-1 items-stretch gap-5 [overflow-anchor:none] md:grid-cols-2">
            <ExperienceCard v-for="item in projects" :key="item.slug" :item="item"
                :expanded="expandedSlug === item.slug"
                :wide="isDesktop && expandedSlug === item.slug"
                :class="{ 'md:col-span-2': isDesktop && expandedSlug === item.slug }"
                :style="{ order: cardOrder.get(item.slug) ?? 0 }" @toggle="toggleCard(item)" @open-shot="openShot" />
        </div>

        <!-- Education -->
        <div v-if="education" class="mt-10 reveal">
            <h3 class="font-mono text-[11px] uppercase tracking-[0.22em] text-[#b8b8b8] mb-3">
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
                    <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-[#b8b8b8]">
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

function cardBySlug(slug: string | null) {
    if (!slug) return

    const grid = gridEl.value
    if (!grid) return

    return Array.from(grid.children).find(
        child => (child as HTMLElement).dataset.project === slug
    ) as HTMLElement | undefined
}

function compensateViewport(card: HTMLElement | undefined, beforeTop: number, allowSnapToTop = true) {
    if (!card) return

    const afterTop = card.getBoundingClientRect().top
    const deltaY = afterTop - beforeTop
    const snapToTop = allowSnapToTop && beforeTop < 24 ? beforeTop - 24 : 0
    const total = deltaY + snapToTop

    if (Math.abs(total) >= 0.5) {
        window.scrollBy({ top: total, left: 0, behavior: 'instant' })
    }
}

const MOBILE_SCROLL_OFFSET = 24

function revealCollapsedCardOnMobile(card: HTMLElement | undefined) {
    if (!card || !card.isConnected) return

    const rect = card.getBoundingClientRect()
    if (rect.top >= 0) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const targetTop = Math.max(0, window.scrollY + rect.top - MOBILE_SCROLL_OFFSET)

    window.scrollTo({
        top: targetTop,
        left: 0,
        behavior: reduceMotion ? 'auto' : 'smooth',
    })
}

async function applyExpansion(nextSlug: string | null) {
    const card = cardBySlug(nextSlug ?? expandedSlug.value)

    if (!isDesktop.value) {
        const isClosing = nextSlug === null

        expandedSlug.value = nextSlug
        await nextTick()

        if (isClosing) revealCollapsedCardOnMobile(card)
        return
    }

    const beforeTop = card?.getBoundingClientRect().top ?? 0
    const allowSnapToTop = isDesktop.value || nextSlug === null

    expandedSlug.value = nextSlug
    await nextTick()

    compensateViewport(card, beforeTop, allowSnapToTop)
}

function toggleCard(item: Experience) {
    if (transitionRunning) return

    const nextSlug = expandedSlug.value === item.slug ? null : item.slug

    if (typeof document === 'undefined') {
        expandedSlug.value = nextSlug
        return
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion || !isDesktop.value) {
        void applyExpansion(nextSlug)
        return
    }

    void flipFallback(nextSlug)
}

// Smooth FLIP reflow without View Transitions snapshots (avoids capture stalls).
async function flipFallback(nextSlug: string | null) {
    const grid = gridEl.value
    const card = cardBySlug(nextSlug ?? expandedSlug.value)

    if (!grid || !card) {
        void applyExpansion(nextSlug)
        return
    }

    transitionRunning = true
    const cards = Array.from(grid.children) as HTMLElement[]
    const before = new Map(cards.map(el => [el, el.getBoundingClientRect()]))

    expandedSlug.value = nextSlug
    await nextTick()

    const after = new Map(cards.map(el => [el, el.getBoundingClientRect()]))

    const beforeCard = before.get(card)
    const afterCard = after.get(card)
    const allowSnapToTop = isDesktop.value || nextSlug === null
    let scrollDelta = 0

    if (beforeCard && afterCard) {
        const deltaY = afterCard.top - beforeCard.top
        const snapToTop = allowSnapToTop && beforeCard.top < 24 ? beforeCard.top - 24 : 0
        const total = deltaY + snapToTop

        if (Math.abs(total) >= 0.5) {
            scrollDelta = total
            window.scrollBy({ top: total, left: 0, behavior: 'instant' })
        }
    }

    const animations: Animation[] = []

    cards.forEach(el => {
        const oldRect = before.get(el)
        const newRect = after.get(el)
        if (!oldRect || !newRect) return

        const dx = oldRect.left - newRect.left
        const dy = oldRect.top - (newRect.top - scrollDelta)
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

// Keep the expanded card in its original row using CSS order instead of
// moving DOM nodes: if it sits in the second column, place it at the start
// of the row so it can span both columns without an empty cell.
const cardOrder = computed(() => {
    const base = projects.value
    const order = new Map(base.map((item, index) => [item.slug, index]))
    const slug = expandedSlug.value
    if (!slug || !isDesktop.value) return order

    const index = base.findIndex(item => item.slug === slug)
    if (index <= 0 || index % 2 === 0) return order

    const current = base[index]
    const previous = base[index - 1]
    if (!current || !previous) return order

    order.set(current.slug, index - 1)
    order.set(previous.slug, index)
    return order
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
