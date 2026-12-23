<template>
  <div
    class="relative w-full min-h-screen bg-neutral-950 text-neutral-200 overflow-hidden selection:bg-red-600 selection:text-white">
    <a href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-red-600 focus:text-white focus:px-4 focus:py-2.5 focus:font-mono focus:text-sm">
      {{ t('a11y.skipToContent') }}
    </a>

    <Background />
    <PageLoader />

    <ClientOnly>
      <IntroSplash />
      <ScrollProgress />
      <CustomCursor />
    </ClientOnly>

    <SectionNav :sections="navSections" />

    <main
      id="main"
      class="relative z-10 max-w-5xl mx-auto bg-neutral-950 border-x border-neutral-800/60 min-h-screen flex flex-col px-5 md:px-10 lg:px-16 py-10 md:py-16">

      <div class="fixed top-4 right-4 md:top-6 md:right-6 z-30">
        <ClientOnly>
          <LanguageToggle />
        </ClientOnly>
      </div>

      <div id="hero">
        <Hero />
      </div>
      <div id="about">
        <About />
      </div>
      <div id="stack">
        <Stack />
      </div>
      <div id="projects">
        <Experience />
      </div>

      <div id="contacts">
        <SectionHeading :title="t('contact.title')" size="large" class="reveal mt-10 mb-8 md:mb-10" />

        <Contacts />
      </div>

      <Footer />

    </main>
  </div>
</template>

<script setup lang="ts">
import Background from '@/components/shared/Background.vue';
import PageLoader from '@/components/shared/PageLoader.vue';
import IntroSplash from '@/components/shared/IntroSplash.vue';
import Hero from '@/components/shared/Hero.vue';
import LanguageToggle from '@/components/shared/LanguageToggle.vue';
import SectionNav from '@/components/shared/SectionNav.vue';
import SectionHeading from '@/components/shared/SectionHeading.vue';
import ScrollProgress from '@/components/shared/ScrollProgress.vue';
import CustomCursor from '@/components/shared/CustomCursor.vue';

useSmoothScroll()

const { t, locale } = useI18n()

const navSections = computed(() => [
  { id: 'hero', label: t('nav.hero') },
  { id: 'about', label: t('nav.about') },
  { id: 'stack', label: t('nav.stack') },
  { id: 'projects', label: t('nav.projects') },
  { id: 'contacts', label: t('nav.contacts') },
])

useHead(() => ({
  htmlAttrs: {
    lang: locale.value,
    style: 'background-color:#0B0B0B;color-scheme:dark',
  },
  title: t('meta.title'),
  meta: [
    { name: 'theme-color', content: '#0B0B0B' },
    { name: 'description', content: t('meta.description') },
    { property: 'og:title', content: t('meta.ogTitle') },
    { property: 'og:description', content: t('meta.ogDescription') },
    { property: 'og:image', content: '/mervik.jpg' },
    { property: 'og:url', content: 'https://mervik.ru/' },
    { name: 'twitter:card', content: 'summary_large_image' }
  ]
}))
</script>
