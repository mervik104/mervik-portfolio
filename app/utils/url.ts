export function prettyHost(url: string, fallback = ''): string {
    try {
        return new URL(url, 'https://mervik.ru').hostname.replace(/^www\./, '')
    } catch {
        return fallback
    }
}
