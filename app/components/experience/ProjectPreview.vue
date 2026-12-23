<template>
    <div ref="rootEl" class="group/preview relative">
        <div
            class="relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/80 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/5 transition-colors duration-300 group-hover/preview:border-red-800/50">
            <!-- Browser chrome -->
            <div class="flex items-center gap-2 border-b border-neutral-800/80 bg-neutral-950/90 px-3 py-2">
                <span class="flex gap-1.5" aria-hidden="true">
                    <span class="size-2 rounded-full bg-red-500/70" />
                    <span class="size-2 rounded-full bg-amber-400/60" />
                    <span class="size-2 rounded-full bg-emerald-500/50" />
                </span>
                <span
                    class="ml-1 flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-md border border-neutral-800/80 bg-neutral-900/70 px-2 py-1 font-mono text-[9px] tracking-wide text-[#b8b8b8]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                        class="size-2.5 shrink-0 text-[#b8b8b8]" aria-hidden="true">
                        <rect x="5" y="10" width="14" height="10" rx="2" />
                        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                    <span class="truncate">{{ host }}</span>
                </span>
                <span class="font-mono text-[9px] uppercase tracking-[0.18em] text-[#b8b8b8]">preview</span>
            </div>

            <!-- Media -->
            <div class="relative aspect-[16/10] w-full overflow-hidden bg-neutral-950">
                <template v-if="images.length && !allFailed">
                    <div v-if="!loadedActive"
                        class="absolute inset-0 bg-linear-to-br from-neutral-900 via-neutral-950 to-red-950/20 motion-safe:animate-pulse" />

                    <img v-for="(src, i) in images" :key="`${src}-${i}`" :src="src" :alt="altText" loading="lazy"
                        decoding="async" :class="imageClass(i)" @load="onLoad(i, $event)" @error="onError(i)" />

                    <!-- Blurred backdrop: fills the frame when the image is contained -->
                    <img v-if="expanded || portrait[activeIndex]" :src="images[activeIndex]" alt="" aria-hidden="true"
                        loading="lazy" decoding="async"
                        class="preview-blur absolute inset-0 z-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />
                </template>

                <!-- Fallback / loading mock -->
                <div v-else class="absolute inset-0 overflow-hidden bg-neutral-950">
                    <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(220,38,38,0.18),transparent_55%),radial-gradient(circle_at_80%_90%,rgba(127,29,29,0.22),transparent_55%)]" />
                    <div class="noise" />
                    <div class="relative flex h-full flex-col justify-between p-4 md:p-5">
                        <div class="flex items-center justify-between">
                            <span class="h-1.5 w-16 rounded-full bg-red-500/40" />
                            <span class="h-1.5 w-8 rounded-full bg-neutral-700/70" />
                        </div>
                        <div class="mx-auto flex flex-col items-center gap-2 text-center">
                            <span
                                class="grid size-12 md:size-16 place-items-center rounded-2xl border border-red-800/40 bg-red-950/30 font-display text-2xl md:text-3xl tracking-widest text-red-400/90">
                                {{ initials }}
                            </span>
                            <span class="font-mono text-[9px] md:text-[10px] uppercase tracking-[0.22em] text-[#b8b8b8]">
                                {{ t('projects.previewSoon') }}
                            </span>
                        </div>
                        <div class="space-y-1.5">
                            <span class="block h-1.5 w-2/3 rounded-full bg-neutral-800" />
                            <span class="block h-1.5 w-1/3 rounded-full bg-neutral-800/70" />
                        </div>
                    </div>
                </div>

                <div
                    class="pointer-events-none absolute inset-0 z-[3] bg-linear-to-t from-neutral-950/35 via-transparent to-transparent" />

                <!-- Lightbox trigger -->
                <button v-if="images.length && !allFailed" type="button"
                    class="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600"
                    :aria-label="`${t('projects.openShot')}: ${project.company[locale]}`" @click="open">
                    <span class="sr-only">{{ t('projects.openShot') }}</span>
                </button>

                <!-- Arrows (shown on hover / focus) -->
                <template v-if="images.length > 1">
                    <button type="button" :aria-label="t('projects.previous')"
                        class="absolute left-2 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-neutral-950/75 text-neutral-300 opacity-0 backdrop-blur-sm transition-all duration-200 hover:border-red-700 hover:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 group-hover/preview:opacity-100"
                        @click.stop="prev">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-4"
                            aria-hidden="true">
                            <path d="M15 5l-7 7 7 7" />
                        </svg>
                    </button>

                    <button type="button" :aria-label="t('projects.next')"
                        class="absolute right-2 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-neutral-950/75 text-neutral-300 opacity-0 backdrop-blur-sm transition-all duration-200 hover:border-red-700 hover:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 group-hover/preview:opacity-100"
                        @click.stop="next">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-4"
                            aria-hidden="true">
                            <path d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    <!-- Dots -->
                    <div class="absolute inset-x-0 bottom-2 z-20 flex justify-center gap-1.5">
                        <button v-for="(src, i) in images" :key="`dot-${src}-${i}`" type="button"
                            class="h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                            :class="i === activeIndex
                                ? 'w-5 bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.7)]'
                                : 'w-1.5 bg-white/80 ring-1 ring-neutral-950/70 hover:bg-white'"
                            :aria-label="`${t('projects.shot')} ${i + 1}`"
                            :aria-current="i === activeIndex ? 'true' : undefined" @click.stop="goTo(i)" />
                    </div>
                </template>

                <span
                    class="pointer-events-none absolute bottom-2 right-2 z-20 hidden items-center gap-1 rounded-full border border-white/10 bg-neutral-950/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-300 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/preview:opacity-100 sm:inline-flex">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-3"
                        aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m16.5 16.5 4 4M11 8v6M8 11h6" />
                    </svg>
                    {{ t('projects.openShot') }}
                </span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { Project } from '@/data/content'
import { getProjectImages } from '@/utils/projectImages'
import { prettyHost } from '@/utils/url'

const props = withDefaults(defineProps<{
    project: Project
    autoplay?: boolean
    expanded?: boolean
}>(), {
    autoplay: false,
    expanded: false,
})

const emit = defineEmits<{
    (e: 'open', index: number): void
}>()

const { t, locale } = useI18n()

const AUTOPLAY_MS = 2800

const rootEl = ref<HTMLElement | null>(null)
const activeIndex = ref(0)
const loaded = reactive<Record<number, boolean>>({})
const failed = reactive<Record<number, boolean>>({})
const portrait = reactive<Record<number, boolean>>({})

const images = computed(() => getProjectImages(props.project))

const allFailed = computed(() => images.value.length > 0 && images.value.every((_, i) => failed[i]))

const loadedActive = computed(() => Boolean(loaded[activeIndex.value]))

const altText = computed(() => {
    const name = props.project.company[locale.value]
    return images.value.length > 1 ? `${name} — ${activeIndex.value + 1}/${images.value.length}` : name
})

const host = computed(() => {
    const url = props.project.website
    if (!url) return `${props.project.slug}.preview`
    return prettyHost(url, props.project.slug)
})

const initials = computed(() => {
    const words = props.project.company[locale.value]
        .replace(/[«»"'()]/g, '')
        .split(/\s+/)
        .filter(Boolean)

    return words.map(w => w[0]).filter(c => c && /[\p{L}\p{N}]/u.test(c)).slice(0, 2).join('').toUpperCase()
})

/* -------------------------------------------------------------------------- */
/* Image loading                                                              */
/* -------------------------------------------------------------------------- */

function imageClass(index: number) {
    const contained = props.expanded || portrait[index]

    return [
        'gallery-img absolute inset-0 h-full w-full transition-[opacity,transform] duration-[850ms] ease-out',
        contained ? 'object-contain p-2 md:p-3' : 'object-cover object-top',
        index === activeIndex.value ? 'z-[2]' : 'z-[1]',
        !loaded[index]
            ? 'opacity-0'
            : index === activeIndex.value
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-[1.02]',
    ]
}

function onLoad(index: number, event: Event) {
    const img = event.target as HTMLImageElement
    loaded[index] = true
    failed[index] = false
    portrait[index] = img.naturalHeight > img.naturalWidth
}

function onError(index: number) {
    loaded[index] = true
    failed[index] = true
}

function syncImages() {
    const nodes = rootEl.value?.querySelectorAll<HTMLImageElement>('img.gallery-img') ?? []
    nodes.forEach((img, index) => {
        if (!img.complete) return
        if (img.naturalWidth > 0) {
            onLoad(index, { target: img } as unknown as Event)
        } else {
            onError(index)
        }
    })
}

function resetState() {
    activeIndex.value = 0
    Object.keys(loaded).forEach(key => { delete loaded[Number(key)] })
    Object.keys(failed).forEach(key => { delete failed[Number(key)] })
    Object.keys(portrait).forEach(key => { delete portrait[Number(key)] })
}

/* -------------------------------------------------------------------------- */
/* Navigation / autoplay                                                      */
/* -------------------------------------------------------------------------- */

let timer = 0

function stopTimer() {
    if (timer) {
        window.clearInterval(timer)
        timer = 0
    }
}

function startTimer() {
    stopTimer()

    if (!props.autoplay || images.value.length < 2) return
    if (typeof window.matchMedia === 'function' && (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    )) return

    timer = window.setInterval(() => {
        activeIndex.value = (activeIndex.value + 1) % images.value.length
    }, AUTOPLAY_MS)
}

function restartTimer() {
    startTimer()
}

function goTo(index: number) {
    const count = images.value.length
    if (!count) return
    activeIndex.value = ((index % count) + count) % count
    restartTimer()
}

function prev() {
    goTo(activeIndex.value - 1)
}

function next() {
    goTo(activeIndex.value + 1)
}

function open() {
    if (!images.value.length || allFailed.value) return
    emit('open', activeIndex.value)
}

watch(() => props.autoplay, startTimer)
watch(() => props.project.images, async () => {
    resetState()
    await nextTick()
    syncImages()
    startTimer()
}, { deep: true })

onMounted(async () => {
    await nextTick()
    syncImages()
    startTimer()
})

onBeforeUnmount(stopTimer)
</script>

<style scoped>
.preview-blur {
    will-change: filter;
}

@media (hover: none), (pointer: coarse) {
    .preview-blur {
        filter: blur(20px);
        will-change: auto;
    }
}

.noise {
    position: absolute;
    inset: 0;
    opacity: 0.05;
    background-image: radial-gradient(circle at center, rgba(255, 255, 255, 0.18) 1px, transparent 1px);
    background-size: 3px 3px;
    mix-blend-mode: overlay;
}

@media (prefers-reduced-motion: reduce) {
    img {
        transition-duration: 0.01ms !important;
    }
}
</style>
