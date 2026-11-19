import { readdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const PROJECTS_DIR = join(ROOT, 'public', 'projects')
const OUTPUT_FILE = join(ROOT, 'app', 'data', 'project-images.json')

const IMAGE_RE = /\.(webp|png|jpe?g|avif)$/i
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

async function main() {
    const entries = await readdir(PROJECTS_DIR, { withFileTypes: true }).catch(() => [])
    const manifest = {}

    for (const entry of entries) {
        if (!entry.isDirectory()) continue

        const files = (await readdir(join(PROJECTS_DIR, entry.name), { withFileTypes: true }))
            .filter(file => file.isFile() && IMAGE_RE.test(file.name))
            .map(file => file.name)
            .sort(collator.compare)

        if (files.length) {
            manifest[entry.name] = files.map(file => `/projects/${entry.name}/${file}`)
        }
    }

    await writeFile(OUTPUT_FILE, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8')

    const projects = Object.keys(manifest).length
    const images = Object.values(manifest).reduce((total, list) => total + list.length, 0)
    console.log(`project images: ${images} files in ${projects} projects`)
}

main().catch(error => {
    console.error(error)
    process.exit(1)
})
