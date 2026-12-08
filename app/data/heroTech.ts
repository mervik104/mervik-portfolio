import { stack } from './stack'

export type HeroTechSize = 'large' | 'medium' | 'small'

export type HeroTech = {
    name: string
    icon: string
    color: string
    size: HeroTechSize
    white?: boolean
}

type HeroTechItem = {
    stackName: string
    label: string
    color: string
    size: HeroTechSize
    white?: boolean
}

const HERO_TECH_ITEMS: HeroTechItem[] = [
    { stackName: 'React', label: 'React', color: '#61dafb', size: 'large' },
    { stackName: 'Node.js', label: 'Node.js', color: '#68a063', size: 'large' },
    { stackName: 'TypeScript', label: 'TypeScript', color: '#3178c6', size: 'large' },
    { stackName: 'Nuxt.js', label: 'Nuxt', color: '#00dc82', size: 'large' },

    { stackName: 'Vue.js', label: 'Vue.js', color: '#41b883', size: 'medium' },
    { stackName: 'PostgreSQL', label: 'PostgreSQL', color: '#336791', size: 'medium' },
    { stackName: 'Docker', label: 'Docker', color: '#2496ed', size: 'medium' },
    { stackName: 'Tailwind CSS', label: 'Tailwind CSS', color: '#38bdf8', size: 'medium' },
    { stackName: 'Cloudflare Workers', label: 'Cloudflare', color: '#f48120', size: 'medium' },

    { stackName: 'MongoDB', label: 'MongoDB', color: '#47a248', size: 'small' },
    { stackName: 'Express.js', label: 'Express.js', color: '#e2e8f0', size: 'small', white: true },
    { stackName: 'Hono', label: 'Hono', color: '#ff5c00', size: 'small' },
    { stackName: 'Redux', label: 'Redux / Pinia', color: '#764abc', size: 'small' },
    { stackName: 'Git', label: 'Git', color: '#f14e32', size: 'small' },
    { stackName: 'Vite', label: 'Vite', color: '#646cff', size: 'small' },
]

const stackTech = new Map(
    stack.flatMap(category => category.items).map(item => [item.name, item] as const)
)

export const HERO_TECH: HeroTech[] = HERO_TECH_ITEMS.flatMap(({ stackName, label, color, size, white }) => {
    const tech = stackTech.get(stackName)
    return tech ? [{ name: label, icon: tech.icon, color, size, white }] : []
})
