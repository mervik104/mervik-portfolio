<template>
    <footer class="mt-24 md:mt-32 pt-8 md:pt-10 border-t border-neutral-900 reveal reveal-delay-5">
        <div class="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div class="space-y-1.5">
                <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
                    {{ t('footer.rights') }}
                </p>
                <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
                    Nuxt · Tailwind CSS · GitHub Pages
                </p>
            </div>

            <a href="#hero"
                class="inline-flex items-center gap-2 rounded-lg border border-neutral-800 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400 transition-colors hover:border-red-800/70 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950">
                {{ t('footer.top') }}
                <span aria-hidden="true">↑</span>
            </a>
        </div>
    </footer>
</template>
<script lang="ts" setup>
const { t } = useI18n()
</script>
