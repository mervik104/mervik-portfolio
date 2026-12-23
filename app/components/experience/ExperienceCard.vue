<template>
    <article ref="tiltEl" :data-project="item.slug" :class="card({ commercial: isCommercial })" @pointermove="moveSpotlight"
        @pointerenter="onPointerEnter" @pointerleave="onPointerLeave" @focusin="focused = true"
        @focusout="onFocusOut">
        <div :class="topLine({ commercial: isCommercial })" />

        <!-- Preview -->
        <div class="relative shrink-0 p-3 pb-0">
            <ProjectPreview :project="item" :autoplay="autoplay" :expanded="wide"
                @open="$emit('openShot', item, $event)" />
        </div>

        <!-- Content -->
        <div class="relative z-10 flex min-w-0 flex-1 flex-col p-4 sm:p-5 md:p-6">
            <!-- Meta -->
            <p class="font-mono uppercase text-[10px] sm:text-[11px] tracking-[0.22em] text-red-500">
                {{ item.period[locale] }}
            </p>

            <!-- Title -->
            <h3 class="mt-3 text-balance font-display text-2xl leading-none tracking-wide text-neutral-100 md:text-[27px]">
                {{ item.company[locale] }}
            </h3>

            <p class="mt-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-neutral-300">
                {{ item.role[locale] }}
            </p>

            <!-- Description -->
            <div class="relative mt-3" :class="wide ? 'max-w-4xl' : ''">
                <div ref="textEl" class="experience-description text-pretty text-[13px] md:text-sm leading-relaxed text-neutral-300"
                    :class="!isExpanded ? 'line-clamp-3' : ''"
                    :style="{ maxHeight: isExpanded ? fullHeight + 'px' : (ready ? collapsedHeight + 'px' : undefined) }">
                    {{ item.description[locale] }}
                </div>
            </div>

            <button v-if="needsToggle || isExpanded" type="button" :aria-expanded="isExpanded" :class="toggleButton()" @click="toggle">
                {{ isExpanded ? t('experience.showLess') : t('experience.showMore') }}

                <ChevronDownIcon :class="chevron({ expanded: isExpanded })" class="size-3.5" />
            </button>

            <!-- Tech -->
            <div v-if="item.tech.length" class="mt-3.5 flex flex-wrap gap-1.5">
                <TechBadge v-for="tech in item.tech" :key="tech" :name="tech" />
            </div>

            <!-- Footer: links + status badges -->
            <div class="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
                <div class="flex flex-wrap items-center gap-2">
                    <a v-if="item.github" :href="item.github" target="_blank" rel="noopener noreferrer"
                        :class="linkButton({ kind: 'github' })">
                        <GithubIcon class="size-4" />
                        {{ t('experience.github') }}
                    </a>

                    <a v-if="item.website" :href="item.website" target="_blank" rel="noopener noreferrer"
                        :class="linkButton({ kind: 'website' })">
                        <SiteIcon class="size-4" />
                        {{ t('experience.openSite') }}
                    </a>
                </div>

                <div v-if="item.commercial || item.status" class="flex flex-wrap items-center gap-1.5">
                    <span v-if="item.commercial" :class="badge({ tone: 'commercial' })" role="note"
                        :aria-label="t('experience.commercial')">
                        <BriefcaseIcon class="size-3" />
                        {{ t('experience.commercial') }}
                    </span>

                    <div v-if="item.status" :class="statusClasses.badge" role="status" :aria-label="statusLabel">
                        <span class="relative flex h-1.5 w-1.5">
                            <span :class="statusClasses.ping" />
                            <span :class="statusClasses.dot" />
                        </span>

                        <span :class="statusClasses.label">
                            {{ statusLabel }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </article>
</template>

<script setup lang="ts">
import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
} from 'vue'

import { tv } from 'tailwind-variants'

import type { Experience } from '@/data/experience'
import { moveSpotlight } from '@/utils/spotlight'

import GithubIcon from '../icons/GithubIcon.vue'
import SiteIcon from '../icons/SiteIcon.vue'
import ChevronDownIcon from '../icons/ChevronDownIcon.vue'
import BriefcaseIcon from '../icons/BriefcaseIcon.vue'
import ProjectPreview from './ProjectPreview.vue'
import TechBadge from '../shared/TechBadge.vue'

const props = withDefaults(defineProps<{
    item: Experience
    expanded?: boolean
    wide?: boolean
}>(), {
    expanded: false,
    wide: false,
})

const emit = defineEmits<{
    (e: 'openShot', item: Experience, index: number): void
    (e: 'toggle'): void
}>()

const { t, locale } = useI18n()

const isCommercial = computed(() => props.item.commercial === true)
const isExpanded = computed(() => props.expanded)

/* -------------------------------------------------------------------------- */
/* Autoplay on card hover / focus                                             */
/* -------------------------------------------------------------------------- */

const hovered = ref(false)
const focused = ref(false)
const autoplay = computed(() => !isExpanded.value && (hovered.value || focused.value))

function onPointerEnter(event: PointerEvent) {
    if (event.pointerType !== 'touch') hovered.value = true
}

function onPointerLeave(event: PointerEvent) {
    if (event.pointerType !== 'touch') hovered.value = false
}

function onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (!next || !(event.currentTarget as HTMLElement).contains(next)) {
        focused.value = false
    }
}

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */

const card = tv({
    base: [
        'group spotlight relative flex flex-col overflow-hidden rounded-2xl border [overflow-anchor:none]',
        'bg-neutral-950',
        'transition-[transform,border-color,box-shadow] duration-300',
        'motion-safe:hover:-translate-y-0.5',
    ].join(' '),

    variants: {
        commercial: {
            true: 'border-amber-500/25 hover:border-amber-400/50 hover:shadow-[0_0_45px_rgba(245,158,11,0.10)]',
            false: 'border-neutral-800/80 hover:border-red-800/60 hover:shadow-[0_0_40px_rgba(220,38,38,0.10)]',
        },
    },
})

const topLine = tv({
    base: 'absolute top-0 left-0 z-20 h-px w-full bg-linear-to-r from-transparent to-transparent',
    variants: {
        commercial: {
            true: 'via-amber-400/60',
            false: 'via-red-600/50',
        },
    },
})

/* -------------------------------------------------------------------------- */
/* Badges                                                                     */
/* -------------------------------------------------------------------------- */

const badge = tv({
    base: 'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[8px] sm:text-[8.5px] uppercase tracking-[0.16em]',
    variants: {
        tone: {
            commercial: 'border-amber-400/30 bg-amber-400/10 text-amber-300/90',
        },
    },
})

const status = tv({
    slots: {
        badge: 'shrink-0 inline-flex items-center gap-1.5 rounded-md border px-2 py-1',
        ping: 'absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full opacity-70',
        dot: 'relative inline-flex h-1.5 w-1.5 rounded-full',
        label: 'font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em]',
    },

    variants: {
        status: {
            completed: {
                badge: 'border-emerald-800/40 bg-emerald-950/30',
                ping: 'bg-emerald-400',
                dot: 'bg-emerald-400',
                label: 'text-emerald-400',
            },

            development: {
                badge: 'border-amber-800/40 bg-amber-950/30',
                ping: 'bg-amber-400',
                dot: 'bg-amber-400',
                label: 'text-amber-400',
            },

            education: {
                badge: 'border-sky-800/40 bg-sky-950/30',
                ping: 'bg-sky-400',
                dot: 'bg-sky-400',
                label: 'text-sky-400',
            },

            maintenance: {
                badge: 'border-emerald-800/40 bg-emerald-950/30',
                ping: 'bg-emerald-400',
                dot: 'bg-emerald-400',
                label: 'text-emerald-400',
            },

            current: {
                badge: 'border-cyan-800/40 bg-cyan-950/30',
                ping: 'bg-cyan-400',
                dot: 'bg-cyan-400',
                label: 'text-cyan-400',
            },

            archived: {
                badge: 'border-zinc-700/40 bg-zinc-900/40',
                ping: 'bg-zinc-400',
                dot: 'bg-zinc-400',
                label: 'text-zinc-400',
            },
        },
    },
})

const statusLabel = computed(() => {
    switch (props.item.status) {
        case 'completed':
            return t('experience.completed')

        case 'development':
            return t('experience.inDevelopment')

        case 'maintenance':
            return t('experience.maintenance')

        case 'current':
            return t('experience.current')

        case 'education':
            return t('experience.education')

        case 'archived':
            return t('experience.archived')

        default:
            return ''
    }
})

const statusClasses = computed(() => {
    const slots = status({
        status: props.item.status || undefined,
    })

    return {
        badge: slots.badge(),
        ping: slots.ping(),
        dot: slots.dot(),
        label: slots.label(),
    }
})

/* -------------------------------------------------------------------------- */
/* Links / toggle                                                             */
/* -------------------------------------------------------------------------- */

const linkButton = tv({
    base: [
        'group/link inline-flex items-center gap-2',
        'rounded-xl border px-4 py-2 text-sm',
        'transition-all duration-300',
        'focus-visible:outline-none',
        'focus-visible:ring-2 focus-visible:ring-red-600',
        'focus-visible:ring-offset-2',
        'focus-visible:ring-offset-neutral-950',
    ].join(' '),

    variants: {
        kind: {
            github: [
                'border-neutral-800',
                'bg-neutral-900/60',
                'text-neutral-200',
                'hover:-translate-y-0.5 hover:border-red-800',
                'hover:text-red-400',
            ].join(' '),

            website: [
                'border-red-800',
                'bg-red-800/20',
                'text-red-400',
                'hover:-translate-y-0.5 hover:border-red-600',
                'hover:bg-red-800/40',
            ].join(' '),
        },
    },
})

const toggleButton = tv({
    base: [
        'mt-1.5 inline-flex w-fit items-center gap-1 py-0.5',
        'font-mono text-xs uppercase tracking-[0.14em] text-red-400',
        'transition-colors duration-200',
        'hover:text-red-300',
        'focus-visible:outline-none',
        'focus-visible:ring-2',
        'focus-visible:ring-red-600',
        'focus-visible:ring-offset-2',
        'focus-visible:ring-offset-neutral-950',
    ].join(' '),
})

const chevron = tv({
    base: 'transition-transform duration-300',
    variants: {
        expanded: {
            true: 'rotate-180',
            false: 'rotate-0',
        },
    },
})

/* -------------------------------------------------------------------------- */
/* Description                                                                */
/* -------------------------------------------------------------------------- */

const needsToggle = ref(false)

const textEl = ref<HTMLElement | null>(null)
const tiltEl = ref<HTMLElement | null>(null)

useTilt(tiltEl, 4, () => isExpanded.value)

const collapsedHeight = ref(0)
const fullHeight = ref(0)
const ready = ref(false)

let cachedLineHeight = 0

function measure() {
    const el = textEl.value
    if (!el) return

    if (!cachedLineHeight) {
        const styles = window.getComputedStyle(el)
        const lineHeight = Number.parseFloat(styles.lineHeight)
        cachedLineHeight = Number.isFinite(lineHeight) && lineHeight > 0 ? lineHeight : 22
    }

    collapsedHeight.value = Math.ceil(cachedLineHeight * 3)
    fullHeight.value = Math.max(el.scrollHeight, collapsedHeight.value)
    needsToggle.value = fullHeight.value > collapsedHeight.value + 1
    ready.value = true
}

function toggle() {
    if (!needsToggle.value && !isExpanded.value) return
    emit('toggle')
}

let resizeTimer = 0

function onResize() {
    cachedLineHeight = 0
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(measure, 120)
}

onMounted(async () => {
    measure()
    await nextTick()
    measure()

    if (document.fonts?.ready) {
        document.fonts.ready.then(measure).catch(() => {})
    }

    window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
    window.clearTimeout(resizeTimer)
    window.removeEventListener('resize', onResize)
})

watch(locale, () => {
    nextTick(measure)
})

watch(() => props.item.description, () => nextTick(measure))

watch(() => props.expanded, async isExpanded => {
    if (!isExpanded) return
    await nextTick()
    measure()
})
</script>

<style scoped>
.experience-description {
    overflow: hidden;
    transition: max-height 380ms cubic-bezier(0.4, 0, 0.2, 1);
}

@media (prefers-reduced-motion: reduce) {
    .experience-description {
        transition: none;
    }
}
</style>
