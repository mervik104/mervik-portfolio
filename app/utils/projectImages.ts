import manifest from '@/data/project-images.json'
import type { Project } from '@/data/content'

const folderImages = manifest as Record<string, string[]>

export function getProjectImages(project: Pick<Project, 'slug' | 'images'>): string[] {
    const discovered = folderImages[project.slug]
    return discovered?.length ? discovered : project.images ?? []
}
