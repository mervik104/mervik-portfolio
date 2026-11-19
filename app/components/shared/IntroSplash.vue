<template>
    <Teleport to="body">
        <div v-if="active" ref="overlayEl" class="intro-overlay" :class="{ 'is-leaving': leaving }" aria-hidden="true">
            <div class="intro-scanlines" />
            <div class="intro-beam" />
            <div class="intro-vignette" />

            <div class="intro-shell">
                <header class="intro-topbar">
                    <div class="intro-brand">
                        <span class="intro-dots" aria-hidden="true">
                            <i />
                            <i />
                            <i />
                        </span>
                        <span>mervik@portfolio</span>
                    </div>
                    <div class="intro-flags">
                        <span>SSR: ON</span>
                        <span>target: static</span>
                    </div>
                </header>

                <pre ref="codeEl" class="intro-code" />

                <footer class="intro-footer">
                    <span ref="statusEl" class="intro-status">compiling portfolio</span>
                    <span class="intro-progress"><span ref="progressEl" /></span>
                    <span ref="percentEl" class="intro-percent">0%</span>
                </footer>
            </div>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

type Tone = 'bright' | 'dim' | 'ok' | 'prompt'
type Token = { text: string; tone?: Tone }

const TYPE_MS = 880
const FADE_MS = 220
const TOTAL_MS = TYPE_MS + FADE_MS
const CHUNK = 6
const STORAGE_KEY = 'intro_played'

const TOKENS: Token[] = [
    { text: '$ ', tone: 'prompt' },
    { text: 'mervik@portfolio', tone: 'bright' },
    { text: ':~/build$ ' },
    { text: 'nuxt generate', tone: 'bright' },
    { text: ' --preset static\n\n' },
    { text: '[build] ', tone: 'ok' },
    { text: 'content/site.json · 6 projects\n' },
    { text: '[build] ', tone: 'ok' },
    { text: 'components: Hero · About · Stack · Projects\n' },
    { text: '[build] ', tone: 'ok' },
    { text: 'vue 3.5 · nitro 2 · tailwind 4\n\n' },
    { text: '<Portfolio', tone: 'bright' },
    { text: ' lang="ru">\n  ' },
    { text: '<Hero />', tone: 'bright' },
    { text: '\n  ' },
    { text: '<AboutMe />', tone: 'bright' },
    { text: '\n  ' },
    { text: '<TechStack', tone: 'bright' },
    { text: ' items={stack} />\n  ' },
    { text: '<Projects', tone: 'bright' },
    { text: ' images={images} />\n  ' },
    { text: '<Contacts />', tone: 'bright' },
    { text: '\n' },
    { text: '</Portfolio>', tone: 'bright' },
    { text: '\n\n' },
    { text: '[assets] ', tone: 'dim' },
    { text: 'fonts: Inter · DM Mono · Bebas Neue\n' },
    { text: '[assets] ', tone: 'dim' },
    { text: 'images: 32 files / 6 projects\n' },
    { text: '[build] ', tone: 'dim' },
    { text: 'icons: 27 assets · routes: 18 prerendered\n' },
    { text: '[ssr] ', tone: 'dim' },
    { text: 'prerender: / · /resume/ru · /resume/en\n\n' },
    { text: '[ok] ', tone: 'ok' },
    { text: 'tailwind 69.20 kB → gzip 12.09 kB\n' },
    { text: '[ok] ', tone: 'ok' },
    { text: 'client bundle 286.45 kB → gzip 105.91 kB\n' },
    { text: '[ok] ', tone: 'ok' },
    { text: 'fonts: 4 subsets preloaded\n' },
    { text: '[ok] ', tone: 'ok' },
    { text: 'seo: sitemap · robots · og\n' },
    { text: '[ok] ', tone: 'ok' },
    { text: 'a11y: axe checks passed\n\n' },
    { text: '[done] ', tone: 'ok' },
    { text: 'static output .output/public\n\n' },
    { text: '[ready] ', tone: 'ok' },
    { text: 'portfolio built in ' },
    { text: '980ms', tone: 'bright' },
    { text: '\n' },
]

const TOTAL_CHARS = TOKENS.reduce((total, token) => total + token.text.length, 0)

const active = ref(false)
const leaving = ref(false)
const overlayEl = ref<HTMLElement | null>(null)
const codeEl = ref<HTMLElement | null>(null)
const progressEl = ref<HTMLElement | null>(null)
const percentEl = ref<HTMLElement | null>(null)
const statusEl = ref<HTMLElement | null>(null)

let raf = 0
let startTime = 0
let fadeStarted = false
let finished = false
let lastPercent = -1

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
}

function renderCode(visibleChars: number) {
    let remaining = visibleChars
    let html = ''

    for (const token of TOKENS) {
        if (remaining <= 0) break

        const part = token.text.slice(0, remaining)
        const escaped = escapeHtml(part)
        html += token.tone ? `<span class="tok-${token.tone}">${escaped}</span>` : escaped
        remaining -= part.length
    }

    if (codeEl.value) {
        codeEl.value.innerHTML = html + '<span class="intro-caret">▍</span>'
    }
}

function markPlayed() {
    try {
        sessionStorage.setItem(STORAGE_KEY, 'true')
    } catch {
        // Storage may be unavailable in private mode.
    }
}

function clearIntroClass() {
    document.documentElement.classList.remove('intro-pending')
}

function finishImmediately(instant = false) {
    if (finished) return
    finished = true

    cancelAnimationFrame(raf)
    removeListeners()
    markPlayed()
    clearIntroClass()

    if (instant) {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.documentElement.classList.remove('intro-skip')
            })
        })
    } else {
        document.documentElement.classList.remove('intro-skip')
    }

    active.value = false
}

function interrupt() {
    if (!active.value || finished) return

    document.documentElement.classList.add('intro-skip')
    finishImmediately(true)
}

function onKeydown() {
    interrupt()
}

function removeListeners() {
    window.removeEventListener('pointerdown', interrupt)
    window.removeEventListener('keydown', onKeydown)
    window.removeEventListener('wheel', interrupt)
    window.removeEventListener('touchstart', interrupt)
    window.removeEventListener('scroll', interrupt)
}

function addListeners() {
    window.addEventListener('pointerdown', interrupt, { passive: true })
    window.addEventListener('keydown', onKeydown)
    window.addEventListener('wheel', interrupt, { passive: true })
    window.addEventListener('touchstart', interrupt, { passive: true })
    window.addEventListener('scroll', interrupt, { passive: true })
}

function frame(now: number) {
    if (finished) return

    const elapsed = now - startTime
    const typingProgress = Math.min(1, elapsed / TYPE_MS)
    const rawChars = Math.floor(typingProgress * TOTAL_CHARS)
    const visibleChars = Math.min(TOTAL_CHARS, Math.ceil(rawChars / CHUNK) * CHUNK)

    renderCode(visibleChars)

    if (progressEl.value) {
        progressEl.value.style.transform = `scaleX(${typingProgress})`
    }

    const percent = Math.round(typingProgress * 100)
    if (percentEl.value && percent !== lastPercent) {
        percentEl.value.textContent = `${percent}%`
        lastPercent = percent
    }

    if (!fadeStarted && elapsed >= TYPE_MS) {
        fadeStarted = true
        leaving.value = true
        clearIntroClass()
        if (statusEl.value) statusEl.value.textContent = 'ready — launching'
    }

    if (elapsed >= TOTAL_MS) {
        finished = true
        cancelAnimationFrame(raf)
        removeListeners()
        markPlayed()
        clearIntroClass()
        active.value = false
        return
    }

    raf = requestAnimationFrame(frame)
}

onMounted(async () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let played = false

    try {
        played = sessionStorage.getItem(STORAGE_KEY) === 'true'
    } catch {
        // Ignore storage errors.
    }

    if (reduceMotion || played || !document.documentElement.classList.contains('intro-pending')) {
        clearIntroClass()
        return
    }

    startTime = performance.now()
    active.value = true
    await nextTick()

    renderCode(0)
    addListeners()
    raf = requestAnimationFrame(frame)
})

onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    removeListeners()
    if (active.value) markPlayed()
    clearIntroClass()
})
</script>

<style scoped>
.intro-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    overflow: hidden;
    pointer-events: none;
    background: #040705;
    opacity: 1;
    transform: scale(1.01);
    transition:
        opacity 220ms ease,
        transform 220ms ease;
    will-change: opacity, transform;
}

.intro-overlay.is-leaving {
    opacity: 0;
    transform: scale(1);
}

.intro-overlay::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 4;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(circle at center, rgba(57, 255, 120, 0.22), transparent 70%);
}

.intro-overlay.is-leaving::after {
    animation: intro-flash 220ms ease-out forwards;
}

.intro-shell {
    position: relative;
    z-index: 3;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    padding: clamp(16px, 2.6vw, 38px);
    contain: layout paint;
}

.intro-topbar,
.intro-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    color: #5fbf82;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
}

.intro-topbar {
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(57, 255, 120, 0.16);
}

.intro-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    white-space: nowrap;
}

.intro-dots {
    display: flex;
    gap: 5px;
}

.intro-dots i {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: #39ff78;
    box-shadow: 0 0 10px rgba(57, 255, 120, 0.6);
}

.intro-dots i:nth-child(2) {
    opacity: 0.55;
}

.intro-dots i:nth-child(3) {
    opacity: 0.25;
}

.intro-flags {
    display: flex;
    gap: 18px;
    color: #2f8a55;
    white-space: nowrap;
}

.intro-code {
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 20px 0;
    overflow: hidden;
    color: #83e8a6;
    font-family: var(--font-mono);
    font-size: clamp(11px, 1.1vw, 15px);
    line-height: 1.55;
    letter-spacing: -0.01em;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    text-shadow: 0 0 14px rgba(57, 255, 120, 0.14);
    user-select: none;
}

.tok-bright {
    color: #74ff9f;
}

.tok-dim {
    color: #2f8a55;
}

.tok-ok {
    color: #39ff78;
}

.tok-prompt {
    color: #b9ffd0;
}

.intro-caret {
    color: #39ff78;
    animation: intro-caret 0.7s steps(1) infinite;
}

.intro-footer {
    padding-top: 12px;
    border-top: 1px solid rgba(57, 255, 120, 0.16);
}

.intro-status {
    min-width: 150px;
    color: #83e8a6;
    white-space: nowrap;
}

.intro-progress {
    flex: 1;
    height: 1px;
    overflow: hidden;
    background: rgba(57, 255, 120, 0.14);
}

.intro-progress span {
    display: block;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, rgba(57, 255, 120, 0.2), #39ff78);
    box-shadow: 0 0 12px rgba(57, 255, 120, 0.9);
    transform: scaleX(0);
    transform-origin: left center;
}

.intro-percent {
    min-width: 42px;
    color: #39ff78;
    text-align: right;
}

.intro-scanlines {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    opacity: 0.22;
    background: repeating-linear-gradient(
        to bottom,
        transparent 0,
        transparent 2px,
        rgba(0, 0, 0, 0.35) 3px,
        rgba(0, 0, 0, 0.35) 4px
    );
}

.intro-beam {
    position: absolute;
    top: -20%;
    right: 0;
    left: 0;
    z-index: 1;
    height: 18%;
    pointer-events: none;
    background: linear-gradient(to bottom, transparent, rgba(57, 255, 120, 0.06), transparent);
    animation: intro-beam 980ms linear forwards;
}

.intro-vignette {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: radial-gradient(ellipse at center, transparent 35%, rgba(0, 0, 0, 0.6) 100%);
}

@keyframes intro-caret {
    0%,
    49% {
        opacity: 1;
    }

    50%,
    100% {
        opacity: 0;
    }
}

@keyframes intro-beam {
    from {
        transform: translateY(0);
    }

    to {
        transform: translateY(720%);
    }
}

@keyframes intro-flash {
    0% {
        opacity: 0.55;
    }

    100% {
        opacity: 0;
    }
}

@media (max-width: 640px) {
    .intro-flags {
        display: none;
    }

    .intro-status {
        min-width: 0;
    }

    .intro-code {
        padding: 14px 0;
        font-size: 10px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .intro-overlay {
        transition: none;
    }

    .intro-caret,
    .intro-beam {
        animation: none;
    }
}
</style>
