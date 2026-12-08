import type { HighlightToken } from '@/composables/useRichText'

const link = 'about-term-link'

export const aboutHighlights: Record<string, HighlightToken> = {
    // Ссылки на технологии
    vue: { text: 'Vue.js', class: link, href: 'https://vuejs.org' },
    nuxt: { text: 'Nuxt', class: link, href: 'https://nuxt.com' },
    react: { text: 'React', class: link, href: 'https://react.dev' },
    ts: { text: 'TypeScript', class: link, href: 'https://www.typescriptlang.org' },
    restApi: { text: 'REST API', class: link, href: 'https://ru.wikipedia.org/wiki/REST' },
    mongodb: { text: 'MongoDB', class: link, href: 'https://www.mongodb.com' },
    sqlite: { text: 'SQLite', class: link, href: 'https://www.sqlite.org' },
    payloadCms: { text: 'Payload CMS', class: link, href: 'https://payloadcms.com' },
    expressJs: { text: 'Express.js', class: link, href: 'https://expressjs.com' },
    nodejs: { text: 'Node.js', class: link, href: 'https://nodejs.org' },
    cloudflareWorkers: { text: 'Cloudflare Workers', class: link, href: 'https://workers.cloudflare.com' },
    clerk: { text: 'Clerk', class: link, href: 'https://clerk.com' },
    websocket: { text: 'WebSocket', class: link, href: 'https://developer.mozilla.org/docs/Web/API/WebSockets_API' },
    webrtc: { text: 'WebRTC', class: link, href: 'https://webrtc.org' },
    openrouter: { text: 'OpenRouter', class: link, href: 'https://openrouter.ai' },
    cloudflareAi: { text: 'Cloudflare AI', class: link, href: 'https://developers.cloudflare.com/workers-ai/' },
    telegramApi: { text: 'Telegram API', class: link, href: 'https://core.telegram.org/api' },

    // Термины и концепции — ведут на статьи
    cicd: { text: 'CI/CD', class: link, href: 'https://en.wikipedia.org/wiki/Continuous_integration' },
    seo: { text: 'SEO', class: link, href: 'https://en.wikipedia.org/wiki/Search_engine_optimization' },
    jwt: { text: 'JWT', class: link, href: 'https://en.wikipedia.org/wiki/JSON_Web_Token' },
    refreshRu: { text: 'access/refresh-токенами', class: link, href: 'https://en.wikipedia.org/wiki/Access_token' },
    refreshEn: { text: 'access/refresh tokens', class: link, href: 'https://en.wikipedia.org/wiki/Access_token' },
    httpOnly: { text: 'httpOnly', class: link, href: 'https://en.wikipedia.org/wiki/HTTP_cookie#HttpOnly' },
    xss: { text: 'XSS', class: link, href: 'https://en.wikipedia.org/wiki/Cross-site_scripting' },
    liveRu: { text: 'LIVE-подписки', class: link, href: 'https://en.wikipedia.org/wiki/Publish%E2%80%93subscribe_pattern' },
    liveEn: { text: 'LIVE subscriptions', class: link, href: 'https://en.wikipedia.org/wiki/Publish%E2%80%93subscribe_pattern' },
    rag: { text: 'RAG', class: link, href: 'https://en.wikipedia.org/wiki/Retrieval-augmented_generation' },
    llm: { text: 'LLM', class: link, href: 'https://en.wikipedia.org/wiki/Large_language_model' },
    webhooksRu: { text: 'вебхуки', class: link, href: 'https://en.wikipedia.org/wiki/Webhook' },
    webhooksEn: { text: 'webhooks', class: link, href: 'https://en.wikipedia.org/wiki/Webhook' },
}
