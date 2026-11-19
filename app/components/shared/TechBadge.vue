<template>
    <component :is="url ? 'a' : 'span'" :href="url || undefined" :target="url ? '_blank' : undefined"
        :rel="url ? 'noopener noreferrer' : undefined" :title="name"
        class="group/badge inline-flex items-center rounded-md border border-neutral-800/70 bg-neutral-900/40 font-mono uppercase tracking-[0.1em] text-neutral-300 no-underline transition-all duration-200 hover:border-red-500/60 hover:bg-red-950/20 hover:text-red-200 hover:shadow-[0_0_0_1px_rgba(239,68,68,0.14),0_0_18px_-4px_rgba(239,68,68,0.65),inset_0_0_12px_-4px_rgba(239,68,68,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 motion-safe:hover:-translate-y-0.5"
        :class="[sizeClass, url ? 'cursor-pointer' : 'cursor-default']">
        <img v-if="!broken" :key="currentIcon" :src="iconPath(currentIcon)" :alt="''" :width="iconSize"
            :height="iconSize" loading="lazy" decoding="async" :class="[iconClass, 'shrink-0 opacity-80 transition-all duration-200 group-hover/badge:opacity-100 group-hover/badge:brightness-125']"
            @error="onIconError" />

        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
            stroke-linejoin="round" :class="[iconClass, 'shrink-0 text-red-400/90']" aria-hidden="true">
            <path d="m14.6 16.6 4.6-4.6-4.6-4.6L16 6l6 6-6 6zM9.4 16.6 4.8 12l4.6-4.6L8 6l-6 6 6 6z" />
        </svg>

        <span class="relative z-10 leading-none">{{ name }}</span>
    </component>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { stack } from '@/data/stack'
import { iconPath } from '@/utils/iconPath'

const props = withDefaults(defineProps<{
    name: string
    icon?: string
    size?: 'sm' | 'md'
}>(), {
    size: 'sm',
})

const sizeClass = computed(() => props.size === 'md'
    ? 'gap-2 px-2.5 py-1.5 text-[13px]'
    : 'gap-1.5 px-2 py-1 text-[10px]')

const iconClass = computed(() => props.size === 'md' ? 'size-[18px]' : 'size-3.5')
const iconSize = computed(() => props.size === 'md' ? 18 : 14)

const FALLBACK_ICON = 'mdi:code-tags'

const OFFICIAL_URLS: Record<string, string> = {
    'JavaScript': 'https://developer.mozilla.org/docs/Web/JavaScript',
    'TypeScript': 'https://www.typescriptlang.org/',
    'React': 'https://react.dev/',
    'Vue.js': 'https://vuejs.org/',
    'Nuxt.js': 'https://nuxt.com/',
    'Redux': 'https://redux.js.org/',
    'Pinia': 'https://pinia.vuejs.org/',
    'Zustand': 'https://zustand.docs.pmnd.rs/',
    'HTML5': 'https://developer.mozilla.org/docs/Web/HTML',
    'CSS': 'https://developer.mozilla.org/docs/Web/CSS',
    'SCSS': 'https://sass-lang.com/',
    'Tailwind CSS': 'https://tailwindcss.com/',
    'Node.js': 'https://nodejs.org/',
    'Payload CMS': 'https://payloadcms.com/',
    'Express.js': 'https://expressjs.com/',
    'MongoDB': 'https://www.mongodb.com/',
    'SQLite': 'https://www.sqlite.org/',
    'SurrealDB': 'https://surrealdb.com/',
    'REST API': 'https://developer.mozilla.org/docs/Glossary/REST',
    'Vite': 'https://vite.dev/',
    'Vitest': 'https://vitest.dev/',
    'Git': 'https://git-scm.com/',
    'Npm': 'https://www.npmjs.com/',
    'Bun': 'https://bun.sh/',
    'Yarn': 'https://yarnpkg.com/',
    'Cloudflare Workers': 'https://workers.cloudflare.com/',
    'Cloudflare': 'https://www.cloudflare.com/',
    'WebRTC': 'https://webrtc.org/',
    'PWA': 'https://web.dev/explore/progressive-web-apps',
    'WebSocket': 'https://developer.mozilla.org/docs/Web/API/WebSockets_API',
    'Telegram Bot': 'https://core.telegram.org/bots',
}

const urlByTech = new Map(
    Object.entries(OFFICIAL_URLS).map(([name, url]) => [name.toLowerCase(), url] as const)
)

const url = computed(() => urlByTech.get(props.name.trim().toLowerCase()))

const iconByName = new Map(
    stack.flatMap(category => category.items.map(tech => [tech.name, tech.icon] as const))
)

const resolveIcon = () => props.icon || iconByName.get(props.name) || FALLBACK_ICON

const currentIcon = ref(resolveIcon())
const broken = ref(false)

watch(
    () => [props.icon, props.name],
    () => {
        currentIcon.value = resolveIcon()
        broken.value = false
    }
)

function onIconError() {
    if (currentIcon.value !== FALLBACK_ICON) {
        currentIcon.value = FALLBACK_ICON
        return
    }

    broken.value = true
}
</script>
