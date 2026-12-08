export type IntroTone = 'bright' | 'dim' | 'ok' | 'prompt'

export type IntroToken = {
    text: string
    tone?: IntroTone
}

export const INTRO_TYPE_MS = 760
export const INTRO_FADE_MS = 200
export const INTRO_CHUNK = 6
export const INTRO_STORAGE_KEY = 'intro_played'

export const INTRO_TOKENS: IntroToken[] = [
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

export const INTRO_TOTAL_CHARS = INTRO_TOKENS.reduce((total, token) => total + token.text.length, 0)
