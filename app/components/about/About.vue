<template>
    <section class="mb-16 md:mb-24 max-w-4xl reveal reveal-delay-2">
        <div class="section-heading flex items-center gap-4 mb-6">
            <span class="h-px w-10 bg-red-600 shrink-0" />
            <h2 class="font-display text-xl md:text-2xl tracking-widest uppercase text-neutral-200">
                {{ t('about.title') }}
            </h2>
        </div>

        <div
            class="about-text text-neutral-300 hyphens-auto leading-relaxed text-[15px] md:text-base md:columns-2 md:gap-10 [&>p]:mb-4 [&>p]:break-inside-avoid">
            <p v-for="(para, i) in paragraphs" :key="i" class="text-pretty">
                <template v-for="(seg, j) in para" :key="j">
                    <a v-if="seg.href" :href="seg.href" :class="seg.class" target="_blank"
                        rel="noopener noreferrer">{{ seg.text }}</a>
                    <span v-else-if="seg.class" :class="seg.class">{{ seg.text }}</span>
                    <template v-else>{{ seg.text }}</template>
                </template>
            </p>
        </div>

        <blockquote
            class="relative mt-8 rounded-2xl border border-red-950/60 bg-linear-to-br from-red-950/15 via-neutral-950 to-neutral-950 p-5 md:p-6">
            <span class="absolute left-0 top-5 bottom-5 w-px bg-red-600/60" aria-hidden="true" />
            <p class="text-pretty text-neutral-300 text-sm md:text-[15px] leading-relaxed">
                <template v-for="(seg, j) in approach" :key="j">
                    <a v-if="seg.href" :href="seg.href" :class="seg.class" target="_blank"
                        rel="noopener noreferrer">{{ seg.text }}</a>
                    <span v-else-if="seg.class" :class="seg.class">{{ seg.text }}</span>
                    <template v-else>{{ seg.text }}</template>
                </template>
            </p>
        </blockquote>

        <div class="mt-10">
            <h3 class="font-mono text-red-500 text-xs uppercase tracking-[0.25em] mb-4">
                {{ t('about.focusTitle') }}
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div v-for="(item, i) in about.focus" :key="i"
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
import { content } from '@/data/content'
import FocusIcon from './FocusIcon.vue'

const { t, locale } = useI18n()
const { parse } = useRichText()

const about = content.about

const highlights = {
    vue: { text: 'Vue.js', class: 'text-red-400', href: 'https://vuejs.org' },
    nuxt: { text: 'Nuxt', class: 'text-red-400', href: 'https://nuxt.com' },
    react: { text: 'React', class: 'text-red-400', href: 'https://react.dev' },
    ts: { text: 'TypeScript', class: 'text-red-400', href: 'https://www.typescriptlang.org' },
    restApi: { text: 'REST API', class: 'text-red-400', href: 'https://ru.wikipedia.org/wiki/REST' },
    mongodb: { text: 'MongoDB', class: 'text-red-400', href: 'https://www.mongodb.com' },
    sqlite: { text: 'SQLite', class: 'text-red-400', href: 'https://www.sqlite.org' },
    payloadCms: { text: 'Payload CMS', class: 'text-red-400', href: 'https://payloadcms.com' },
    expressJs: { text: 'Express.js', class: 'text-red-400', href: 'https://expressjs.com' },
}

const paragraphs = computed(() => parse(about.p1[locale.value], highlights))
const approach = computed(() =>
    parse(about.p2[locale.value], highlights)
        .flatMap((paragraph, index) => index === 0 ? paragraph : [{ text: ' ' }, ...paragraph])
)
</script>
