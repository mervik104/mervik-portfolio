<template>
    <Teleport to="body">
        <Transition
            enter-active-class="transition duration-250 ease-out" enter-from-class="opacity-0" enter-to-class="opacity-100"
            leave-active-class="transition duration-200 ease-in" leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="open" data-lenis-prevent
                class="fixed inset-0 z-100 flex flex-col bg-neutral-950/95 backdrop-blur-md"
                role="dialog" aria-modal="true" :aria-label="title" @click.self="close">
                <header class="flex items-center justify-between gap-4 border-b border-neutral-800/70 px-4 py-3 md:px-6">
                    <div class="min-w-0">
                        <p class="truncate font-display text-lg md:text-xl tracking-wider text-neutral-100">{{ title }}</p>
                        <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                            {{ currentIndex + 1 }} / {{ images.length }}
                        </p>
                    </div>

                    <button type="button" ref="closeBtn"
                        class="inline-flex shrink-0 items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900/80 px-3 py-2 font-mono text-xs text-neutral-300 transition-colors hover:border-red-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        @click="close">
                        <span class="hidden sm:inline">{{ t('projects.close') }}</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-4"
                            aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </header>

                <div class="relative flex min-h-0 flex-1 items-center justify-center p-3 md:p-6" @click.self="close">
                    <button v-if="images.length > 1" type="button" :aria-label="t('projects.previous')"
                        class="group absolute left-2 z-10 grid size-10 md:size-12 place-items-center rounded-full border border-neutral-700 bg-neutral-900/80 text-neutral-300 transition-colors hover:border-red-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 md:left-6"
                        @click="prev">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-5"
                            aria-hidden="true">
                            <path d="M15 5l-7 7 7 7" />
                        </svg>
                    </button>

                    <Transition
                        mode="out-in"
                        enter-active-class="transition duration-200 ease-out"
                        enter-from-class="opacity-0 scale-[0.98]"
                        enter-to-class="opacity-100 scale-100"
                        leave-active-class="transition duration-150 ease-in"
                        leave-from-class="opacity-100"
                        leave-to-class="opacity-0">
                        <img v-if="currentImage" :key="currentImage" :src="currentImage" :alt="title"
                            class="max-h-full max-w-full rounded-lg border border-neutral-800 object-contain shadow-[0_30px_90px_-24px_rgba(0,0,0,1)]" />
                    </Transition>

                    <button v-if="images.length > 1" type="button" :aria-label="t('projects.next')"
                        class="group absolute right-2 z-10 grid size-10 md:size-12 place-items-center rounded-full border border-neutral-700 bg-neutral-900/80 text-neutral-300 transition-colors hover:border-red-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 md:right-6"
                        @click="next">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="size-5"
                            aria-hidden="true">
                            <path d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>

                <footer class="border-t border-neutral-800/70 px-4 py-3 md:px-6">
                    <div class="flex items-center justify-between gap-4">
                        <p class="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 sm:block">
                            {{ t('projects.lightboxHint') }}
                        </p>
                        <div class="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5">
                            <button v-for="(image, i) in images" :key="`${image}-${i}`" type="button"
                                class="relative h-10 w-16 shrink-0 overflow-hidden rounded-md border transition-all"
                                :class="i === currentIndex ? 'border-red-600 opacity-100' : 'border-neutral-800 opacity-50 hover:opacity-90'"
                                :aria-label="`${t('projects.shot')} ${i + 1}`"
                                :aria-current="i === currentIndex ? 'true' : undefined" @click="currentIndex = i">
                                <img :src="image" :alt="''" class="h-full w-full object-cover object-top"
                                    loading="lazy" />
                            </button>
                        </div>
                    </div>
                </footer>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{
    open: boolean
    images: string[]
    index: number
    title: string
}>()

const emit = defineEmits<{
    (e: 'close'): void
    (e: 'update:index', value: number): void
}>()

const { t } = useI18n()

const closeBtn = ref<HTMLButtonElement | null>(null)

const currentIndex = computed({
    get: () => props.index,
    set: (value: number) => {
        if (props.images.length === 0) return
        const next = (value + props.images.length) % props.images.length
        emit('update:index', next)
    },
})

const currentImage = computed(() => props.images[currentIndex.value])

function close() {
    emit('close')
}

function prev() {
    currentIndex.value = currentIndex.value - 1
}

function next() {
    currentIndex.value = currentIndex.value + 1
}

function onKeydown(event: KeyboardEvent) {
    if (!props.open) return
    if (event.key === 'Escape') {
        event.preventDefault()
        close()
    } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        prev()
    } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        next()
    }
}

watch(
    () => props.open,
    async open => {
        if (typeof document === 'undefined') return
        document.body.style.overflow = open ? 'hidden' : ''
        if (open) {
            window.addEventListener('keydown', onKeydown)
            requestAnimationFrame(() => closeBtn.value?.focus())
        } else {
            window.removeEventListener('keydown', onKeydown)
        }
    }
)

onBeforeUnmount(() => {
    if (typeof document !== 'undefined') document.body.style.overflow = ''
    window.removeEventListener('keydown', onKeydown)
})
</script>
