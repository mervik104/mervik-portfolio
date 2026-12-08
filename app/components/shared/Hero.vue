<template>
  <header ref="rootEl" class="relative mb-8 mt-4 md:mb-24 md:mt-8">
    <div class="grid grid-cols-1 items-center gap-10 min-[900px]:grid-cols-[1.15fr_0.85fr] min-[900px]:gap-12">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-3 mb-8">
          <p class="font-mono text-red-500 text-[10px] md:text-xs tracking-[0.35em] uppercase border border-red-900/40 bg-red-950/20 px-3 py-1.5 rounded-full w-fit">
            {{ hero.badge[locale] }}
          </p>
          <span class="inline-flex items-center gap-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.18em] text-neutral-300">
            <span class="relative flex h-1.5 w-1.5">
              <span class="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            {{ t('hero.available') }}
          </span>
        </div>

        <div class="flex flex-row items-center gap-5 md:gap-7 group">
          <div class="relative shrink-0">
            <div
              class="absolute inset-0 bg-red-600/25 blur-2xl scale-150 rounded-full motion-safe:transition-transform duration-700 ease-out motion-safe:group-hover:scale-[2]" />
            <img :src="LOGO"
              class="relative object-cover size-16 md:size-32 rounded-2xl md:rounded-3xl ring-1 ring-white/10 drop-shadow-[0_0_26px_rgba(239,68,68,0.4)]"
              :alt="BRAND" width="128" height="128" />
          </div>
          <div class="min-w-0">
            <h1 ref="titleEl" data-gsap-pending class="font-display text-4xl sm:text-[2.5rem] md:text-7xl font-bold tracking-wider text-white leading-none">
              {{ BRAND }}
            </h1>
            <p class="font-mono text-red-500 tracking-[0.18em] uppercase text-xs md:text-lg md:tracking-[0.26em] mt-2">
              {{ hero.role[locale] }}
            </p>
          </div>
        </div>

        <p ref="taglineEl" :key="locale" data-gsap-pending class="text-pretty text-neutral-200 text-[0.9rem] leading-[1.5] md:text-lg md:leading-relaxed border-l-2 border-red-600 pl-4 md:pl-5 mt-8 max-w-2xl">
          {{ hero.tagline[locale] }}
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-3" data-hero-fade data-gsap-pending>
          <a :href="TELEGRAM" target="_blank" rel="noopener noreferrer"
            class="inline-flex items-center gap-2 rounded-xl bg-[#b32d2d] px-5 py-2.5 font-mono text-sm text-white shadow-[0_10px_28px_-18px_rgba(127,29,29,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#c23a3a] hover:shadow-[0_14px_32px_-18px_rgba(185,28,28,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950">
            <TelegramIcon class="size-4" />
            {{ t('hero.writeTelegram') }}
          </a>

          <div class="inline-flex items-stretch overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/60">
            <a :href="activePdf" download rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-4 py-2.5 font-mono text-sm text-neutral-200 transition-colors duration-200 hover:bg-neutral-800/70 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600">
              {{ t('hero.resumePdf') }}
              <span class="text-[10px] text-neutral-500">{{ locale.toUpperCase() }}</span>
              <span aria-hidden="true">↓</span>
            </a>
            <a :href="otherPdf" download rel="noopener noreferrer"
              :aria-label="`${t('hero.resumePdf')} ${otherLocale.toUpperCase()}`"
              class="inline-flex items-center border-l border-neutral-800 px-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500 transition-colors duration-200 hover:bg-neutral-800/70 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600">
              {{ otherLocale.toUpperCase() }}
            </a>
          </div>

          <a href="#projects"
            class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-sm text-neutral-300 transition-colors hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950">
            {{ t('hero.viewProjects') }}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      <div v-if="isTabletUp" class="w-full max-w-[360px] mx-auto min-[900px]:max-w-none">
        <HeroTechShowcase />
      </div>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BRAND, LOGO, PDF_EN, PDF_RU } from '@/data/resume';
import { TELEGRAM } from '@/data/contacts';
import { content } from '@/data/content';
import TelegramIcon from '@/components/icons/TelegramIcon.vue'
import HeroTechShowcase from './HeroTechShowcase.vue'
import { prefersReducedMotion } from '@/composables/useMotion'
import { createHeroScene } from '@/animations/hero'

const { t, locale } = useI18n()

const isTabletUp = useMediaQuery('(min-width: 768px)')

const hero = content.hero
const activePdf = computed(() => locale.value === 'en' ? PDF_EN : PDF_RU)
const otherPdf = computed(() => locale.value === 'en' ? PDF_RU : PDF_EN)
const otherLocale = computed(() => locale.value === 'en' ? 'ru' : 'en')

const rootEl = ref<HTMLElement | null>(null)
const titleEl = ref<HTMLElement | null>(null)
const taglineEl = ref<HTMLElement | null>(null)

const scene = createHeroScene({
  root: rootEl,
  title: titleEl,
  tagline: taglineEl,
})

let introReady = false
let introFallback = 0
let disposed = false

function clearPending() {
  rootEl.value?.querySelectorAll('[data-gsap-pending]').forEach(element => {
    element.removeAttribute('data-gsap-pending')
  })
}

function startWhenReady() {
  if (introReady || disposed) return
  introReady = true
  void scene.build()
}

function onIntroDone() {
  window.clearTimeout(introFallback)
  window.removeEventListener('mervik:intro-done', onIntroDone)
  startWhenReady()
}

onMounted(() => {
  if (prefersReducedMotion()) {
    introReady = true
    clearPending()
    return
  }

  const introPending = document.documentElement.classList.contains('intro-pending')

  if (!introPending) {
    startWhenReady()
    return
  }

  window.addEventListener('mervik:intro-done', onIntroDone, { once: true })
  // Страховка, если событие прелоадера потеряется.
  introFallback = window.setTimeout(onIntroDone, 4000)
})

// key на подзаголовке заставляет Vue пересоздать узел при смене языка,
// поэтому SplitText не пытается патчить уже разбитый текст.
watch(locale, async () => {
  if (prefersReducedMotion() || !introReady) return
  scene.destroy()
  await nextTick()
  void scene.build()
})

onBeforeUnmount(() => {
  disposed = true
  window.clearTimeout(introFallback)
  window.removeEventListener('mervik:intro-done', onIntroDone)
  scene.destroy()
})
</script>
