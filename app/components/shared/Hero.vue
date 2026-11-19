<template>
  <header class="relative mb-16 mt-8 md:mb-24 reveal">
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
        <img :src="LOGO" class="relative object-cover size-16 md:size-20 rounded-xl md:rounded-2xl ring-1 ring-white/10"
          :alt="BRAND" width="80" height="80" />
      </div>
      <div class="min-w-0">
        <h1 class="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-wider text-white leading-none">
          {{ BRAND }}
        </h1>
        <p class="font-mono text-red-500 tracking-[0.22em] uppercase text-[10px] md:text-sm mt-2">
          {{ resume.role }}
        </p>
      </div>
    </div>

    <p class="text-pretty text-neutral-200 text-base md:text-lg border-l-2 border-red-600 pl-4 md:pl-5 mt-8 max-w-2xl leading-relaxed">
      {{ hero.tagline[locale] }}
    </p>

    <div class="mt-8 flex flex-wrap items-center gap-3">
      <a :href="PDF_RU" download rel="noopener noreferrer"
        class="inline-flex items-center gap-2 rounded-xl border border-red-800 bg-red-800/20 px-5 py-2.5 font-mono text-sm text-red-400 transition-all duration-300 hover:-translate-y-0.5 hover:border-red-600 hover:bg-red-800/40 hover:text-red-200 motion-safe:hover:shadow-[0_10px_30px_-12px_rgba(220,38,38,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950">
        {{ t('hero.downloadRu') }}
      </a>
      <a :href="PDF_EN" download rel="noopener noreferrer"
        class="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/60 px-5 py-2.5 font-mono text-sm text-neutral-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-red-800 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950">
        {{ t('hero.downloadEn') }}
      </a>
      <a href="#projects"
        class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-sm text-neutral-300 transition-colors hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950">
        {{ t('hero.viewProjects') }}
        <span aria-hidden="true">↓</span>
      </a>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { BRAND, LOGO, PDF_EN, PDF_RU } from '@/data/resume';
import { getResume } from '@/data/resume';
import { content } from '@/data/content';

const { t, locale } = useI18n()

const hero = content.hero
const resume = computed(() => getResume(locale.value))
</script>
