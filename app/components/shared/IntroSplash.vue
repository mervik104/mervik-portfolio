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

import {
    INTRO_CHUNK as CHUNK,
    INTRO_FADE_MS as FADE_MS,
    INTRO_STORAGE_KEY as STORAGE_KEY,
    INTRO_TOKENS as TOKENS,
    INTRO_TOTAL_CHARS as TOTAL_CHARS,
    INTRO_TYPE_MS as TYPE_MS,
} from '@/data/intro'

const TOTAL_MS = TYPE_MS + FADE_MS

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
let introSignaled = false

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
    const wasPending = document.documentElement.classList.contains('intro-pending')
    document.documentElement.classList.remove('intro-pending')

    // Сообщаем hero, что можно начинать вход. Событие отправляем ровно один раз.
    if (wasPending && !introSignaled) {
        introSignaled = true
        document.documentElement.setAttribute('data-hero-started', 'true')
        window.dispatchEvent(new CustomEvent('mervik:hero-start'))
        window.dispatchEvent(new CustomEvent('mervik:intro-done'))
    }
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
    const mobile = window.matchMedia('(max-width: 767px)').matches
    let played = false

    try {
        played = sessionStorage.getItem(STORAGE_KEY) === 'true'
    } catch {
        // Ignore storage errors.
    }

    if (reduceMotion || mobile || played || !document.documentElement.classList.contains('intro-pending')) {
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
    background: #0B0B0B;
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
    background: radial-gradient(circle at center, rgba(239, 68, 68, 0.24), transparent 70%);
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
    color: #f87171;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
}

.intro-topbar {
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(239, 68, 68, 0.16);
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
    background: #ef4444;
    box-shadow: 0 0 10px rgba(239, 68, 68, 0.6);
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
    color: #991b1b;
    white-space: nowrap;
}

.intro-code {
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 20px 0;
    overflow: hidden;
    color: #f87171;
    font-family: var(--font-mono);
    font-size: clamp(11px, 1.1vw, 15px);
    line-height: 1.55;
    letter-spacing: -0.01em;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    text-shadow: 0 0 14px rgba(239, 68, 68, 0.14);
    user-select: none;
}

.tok-bright {
    color: #fca5a5;
}

.tok-dim {
    color: #991b1b;
}

.tok-ok {
    color: #ef4444;
}

.tok-prompt {
    color: #fecaca;
}

.intro-caret {
    color: #ef4444;
    animation: intro-caret 0.7s steps(1) infinite;
}

.intro-footer {
    padding-top: 12px;
    border-top: 1px solid rgba(239, 68, 68, 0.16);
}

.intro-status {
    min-width: 150px;
    color: #f87171;
    white-space: nowrap;
}

.intro-progress {
    flex: 1;
    height: 1px;
    overflow: hidden;
    background: rgba(239, 68, 68, 0.14);
}

.intro-progress span {
    display: block;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, rgba(239, 68, 68, 0.2), #ef4444);
    box-shadow: 0 0 12px rgba(239, 68, 68, 0.9);
    transform: scaleX(0);
    transform-origin: left center;
}

.intro-percent {
    min-width: 42px;
    color: #ef4444;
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
    background: linear-gradient(to bottom, transparent, rgba(239, 68, 68, 0.06), transparent);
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
