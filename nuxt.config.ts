import tailwindcss from "@tailwindcss/vite";
import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: true,

  nitro: {
    preset: 'static',
    prerender: {
      routes: [
        '/',
        '/resume/ru',
        '/resume/en',
        '/tg',
        '/telegram',
        '/vk',
        '/github',
        '/mail',
        '/discord',
        '/nuxtgram',
      ],
      crawlLinks: false,
    },
  },

  // inlineStyles: true is left off: the production style inliner rewrites
  // `:is(:where(.group):hover *)` into invalid `:hover*`, which breaks every
  // group-hover effect. A normal SSG build keeps CSS in cacheable chunks.
  features: {
    inlineStyles: false,
  },

  modules: ['@nuxtjs/i18n', '@nuxtjs/seo'],

  i18n: {
    locales: [
      { code: 'ru', language: 'ru-RU', file: 'ru.ts' },
      { code: 'en', language: 'en-US', file: 'en.ts' },
    ],
    defaultLocale: 'ru',
    strategy: 'no_prefix',
    langDir: 'locales',
    // Static HTML is always generated with the default locale (ru) to avoid
    // hydration mismatches; the saved locale is restored after hydration in
    // plugins/restore-locale.client.ts.
    detectBrowserLanguage: false,
  },

  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },

  site: {
    url: 'https://mervik.ru',
    name: 'MerVik Portfolio',
    description: 'Портфолио веб-разработчика MerVik',
    defaultLocale: 'ru'
  },
  linkChecker: {
    excludeLinks: [
      '/Boris_Stepanenko_CV_ru.pdf',
      '/Boris_Stepanenko_CV_en.pdf',
    ],
  },

  app: {
    // Deployed to GitHub Pages behind the mervik.ru custom domain (public/CNAME),
    // so the site lives at the domain root. Set NUXT_APP_BASE_URL to publish
    // under a sub-path instead (e.g. /repo-name/).
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      script: [
        // add the `js` class as early as possible — without JS content stays visible
        { innerHTML: "document.documentElement.classList.add('js')", tagPriority: 'critical' },
      ],
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      ],
      link: [
        // fonts above the fold: display heading, mono accents, body grotesk
        { rel: 'preload', href: '/fonts/BebasNeue-Regular.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/DMMono-Regular.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/Inter-cyrillic.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/Inter-latin.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'icon', href: '/favicon.ico' }
      ]
    }
  },
})
