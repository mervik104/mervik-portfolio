import rawContent from '../../content/site.json'

export type Locale = 'ru' | 'en'

export interface Localized {
    ru: string
    en: string
}

export interface FocusItem {
    icon: string
    title: Localized
    text: Localized
}

export interface StackTech {
    name: string
    icon: string
}

export interface StackCategory {
    key: string
    label: Localized
    items: StackTech[]
}

export type ExperienceStatus =
    | 'completed'
    | 'development'
    | 'maintenance'
    | 'current'
    | 'education'
    | 'archived'

export interface Project {
    slug: string
    tech: string[]
    images: string[]
    role: Localized
    company: Localized
    period: Localized
    description: Localized
    github: string
    website: string
    status: ExperienceStatus | ''
    commercial: boolean
}

export interface SiteContent {
    meta: {
        name: string
        brand: string
        photo: string
        logo: string
        pdfRu: string
        pdfEn: string
    }
    hero: {
        badge: Localized
        role: Localized
        tagline: Localized
    }
    about: {
        p1: Localized
        p2: Localized
        sectionTitles: { ru: string[]; en: string[] }
        integrations: {
            title: Localized
            text: Localized
        }
        focus: FocusItem[]
    }
    stack: StackCategory[]
    projects: Project[]
    resume: {
        role: string
        phone: string
        workFormat: Localized
        timezone: Localized
        englishLevel: string
        summary: { ru: string[]; en: string[] }
    }
    contacts: {
        telegram: string
        github: string
        mail: string
        vk: string
        discord: string
        nuxtgram: string
    }
}

export const content = rawContent as unknown as SiteContent
