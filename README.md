# MerVik — Сайт-портфолио и PDF-резюме

Портфолио веб-разработчика MerVik (Boris Stepanenko). Одностраничный сайт на **Nuxt 4** с тёмной темой, красными акцентами, сдержанными код-водяными знаками и лёгким фоном-«созвездием», галереей скриншотов проектов и печатными резюме RU/EN, которые генерируются в **PDF** из тех же данных.

**Живая версия:** [mervik.ru](https://mervik.ru/)

**Резюме онлайн:** [mervik.ru/resume/ru](https://mervik.ru/resume/ru) · [mervik.ru/resume/en](https://mervik.ru/resume/en)

## Стек

- [Nuxt 4](https://nuxt.com) — статическая генерация (`nuxt generate`), обычные JS/CSS-чанки с кэшированием
- [Tailwind CSS v4](https://tailwindcss.com) + Vite-плагин
- [tailwind-variants](https://www.tailwind-variants.org) — управление вариантами классов
- [@nuxtjs/i18n](https://i18n.nuxtjs.org) — русский и английский
- [@nuxtjs/seo](https://nuxtseo.com) — sitemap, robots, Open Graph
- [tsParticles](https://particles.js.org/) — лёгкий фон «созвездие»
- [puppeteer-core](https://pptr.dev/) + локальный Chrome — генерация PDF-резюме
- [axe-core](https://github.com/dequelabs/axe-core) — аудит доступности
- [gh-pages](https://github.com/tschaub/gh-pages) — деплой на GitHub Pages
- **Inter** (гротеск для текста) + **DM Mono** (акценты) + **Bebas Neue** (дисплейные заголовки)

## Возможности

### Сайт

- **Обычная статическая сборка** — `nuxt generate` выдаёт `.output/public` с отдельными JS/CSS-чанками, хэшами в именах и нормальным кэшированием. Никакого single-HTML.
- **Мультиязычность** — RU/EN с переключателем-флагами, без префиксов в URL.
- **SEO** — sitemap.xml, robots.txt, Open Graph/Twitter-карточки, корректные `<html lang>`/`og:locale`.
- **Галерея проектов** — безлимитный массив скриншотов в стилизованной «рамке браузера»: индикаторы, стрелки, автопрокрутка при наведении/фокусе (каждые 2.8 с, crossfade) и полноэкранный лайтбокс (← → / Esc).
- **Fallback скриншотов** — если для проекта нет изображений, показывается аккуратный мок-браузер с инициалами, а не битая картинка.
- **Единая сетка проектов** — сбалансированные карточки: превью сверху, описание, компактные теги и ссылки снизу; 2 колонки на десктопе, 1 на мобильных.
- **Раскрытие карточки на весь ряд** — «Подробнее» растягивает карточку на 2 колонки с плавным морфом через View Transitions API (и FLIP-фолбэком для старых браузеров).
- **Анимации** — reveal при скролле со stagger, плавное раскрытие «Подробнее», spotlight-свечение карточек за курсором, hover-переходы. Всё уважает `prefers-reduced-motion`.
- **Доступность** — `aria-*`, `focus-visible`, `noopener` на внешних ссылках, skip-link.

### Редактирование контента

Весь контент редактируется напрямую в `content/site.json`. После правок пересоберите и опубликуйте сайт:

```bash
bun run deploy
```

Структура JSON:

```jsonc
{
  "hero": { "badge": { "ru": "...", "en": "..." }, "tagline": { "ru": "...", "en": "..." } },
  "about": { "p1": { "ru": "...", "en": "..." }, "p2": { ... }, "focus": [ ... ] },
  "stack": [ { "key": "frontend", "label": { "ru": "Frontend", "en": "Frontend" },
               "items": [ { "name": "Nuxt.js", "icon": "skill-icons:nuxtjs-dark" } ] } ],
  "projects": [ {
    "slug": "nuxtgram",
    "tech": ["Nuxt.js", "Vue.js"],
    "images": [],
    "company": { "ru": "...", "en": "..." },
    "description": { "ru": "...", "en": "..." }
  } ],
  "resume": { "summary": { "ru": ["..."], "en": ["..."] } },
  "contacts": { "telegram": "https://t.me/..." }
}
```

### Скриншоты проектов

```
public/projects/<slug>/
  1.webp
  2.webp
  3.webp
```

- Имя папки = `slug` проекта.
- Все изображения из папки подхватываются автоматически: `1.webp`, `2.webp`, `3.webp` и т.д. (сортировка натуральная).
- `scripts/generate-project-images.mjs` генерирует `app/data/project-images.json` при `dev`/`build`/`typecheck` — вручную прописывать пути не нужно.
- Поле `projects[].images` в JSON остаётся как fallback для удалённых URL или ручного списка; при наличии файлов в папке приоритет у папки.
- Можно смешивать десктопные и мобильные кадры: портретные картинки автоматически показываются целиком, без обрезки.
- Рекомендуемый формат — WebP, десктоп 1440–1920 px, мобильный 390–430 px.
- Если скриншотов нет — сайт сам покажет fallback-мок.
- Подробнее — `public/projects/README.md`.

## Структура проекта

```
content/
  site.json                — единственный источник контента (ручное редактирование JSON)
app/
  assets/css/main.css      — шрифты, тема Tailwind, reveal/spotlight, reduced-motion
  components/
    shared/                — Hero, Background, BackgroundCode, LanguageToggle, SectionNav
    about/                 — «Обо мне»: текст + сетка фокусов
    experience/            — сетка проектов, карточка, превью-браузер, лайтбокс
    stack/                 — информационный список стека
    contacts/              — контакты
    resume/                — секция резюме
  composables/
    useParticles.ts        — tsParticles-фон «созвездие»
    useReveal.ts           — reveal с динамическими карточками
    useRichText.ts         — подсветка терминов
  data/
    content.ts             — типы и импорт content/site.json
    experience.ts          — проекты
    stack.ts               — стек
    resume.ts              — данные резюме
    contacts.ts            — ссылки
  pages/
    index.vue              — главная
    resume/[lang].vue      — резюме
  plugins/
    restore-locale.client.ts — восстановление локали из куки после гидрации
i18n/locales/              — UI-переводы (контент сайта теперь в content/site.json)
public/
  projects/<slug>/         — скриншоты проектов
  fonts/                   — Bebas Neue, DM Mono, Inter
scripts/                   — PDF, иконки, a11y-аудит
nuxt.config.ts             — Nuxt, i18n, SEO, prerender, baseURL
```

## Деплой на GitHub Pages

```bash
bun run deploy
```

Цепочка: `build` (prerender `/`, `/resume/ru`, `/resume/en`, редиректы) → `generate:pdf` → публикация `.output/public` в ветку `gh-pages`. Домен `mervik.ru` задаётся через `public/CNAME`, поэтому сайт живёт в корне домена и абсолютные пути (`/fonts/...`, `/_nuxt/...`, `/projects/...`) работают как есть.

Если проект нужно опубликовать **по подпути** (например, `https://user.github.io/repo/`), задайте:

```bash
NUXT_APP_BASE_URL=/repo/ bun run build
```

## Особенности конфигурации

- **Никакого single-HTML.** Модуль `nuxt-single-html` удалён; сборка — стандартные чанки с хэшами.
- **`inlineStyles: false`.** Прод-инлайнер Nuxt превращает `:is(:where(.group):hover *)` в невалидный `:hover*` и ломает все `group-hover`. CSS остаётся в кэшируемом файле.
- **Контент видим без JS.** Класс `js` на `<html>` добавляется коротким inline-скриптом; reveal-скрытие включается только при наличии JS.
- **Локаль резюме.** `/resume/[lang]` переключает i18n-локаль в `useAsyncData`, а `<html lang>`/`og:locale` переопределяются через повышенный `tagPriority`.
- **Порядок карточек.** Массив `projects` в JSON — это порядок на сайте. Все карточки выводятся в единой сетке 2 колонки.
- **Поля PDF** задаются в скрипте генерации, а не в CSS `@page`.
