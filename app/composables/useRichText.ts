export interface HighlightToken {
    text: string
    class?: string
    href?: string
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function buildHighlightIndex(highlights: Record<string, HighlightToken>) {
    const byText = new Map<string, HighlightToken>()

    Object.values(highlights).forEach(token => {
        if (token.text) byText.set(token.text, token)
    })

    const terms = [...byText.keys()].sort((a, b) => b.length - a.length)

    const regex = terms.length
        ? new RegExp(
            `(?<![\\p{L}\\p{N}_])(${terms.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}_])`,
            'gu',
        )
        : null

    return { byText, regex }
}

function tokenizeText(
    text: string,
    index: ReturnType<typeof buildHighlightIndex>,
): HighlightToken[] {
    if (!text) return []
    if (!index.regex) return [{ text }]

    const result: HighlightToken[] = []
    let lastIndex = 0

    for (const match of text.matchAll(index.regex)) {
        const start = match.index ?? 0
        if (start > lastIndex) result.push({ text: text.slice(lastIndex, start) })

        const value = match[0]
        const token = index.byText.get(value)
        result.push(token ? { ...token, text: value } : { text: value })

        lastIndex = start + value.length
    }

    if (lastIndex < text.length) result.push({ text: text.slice(lastIndex) })

    return result
}

export function useRichText() {
    function parse(template: string, highlights: Record<string, HighlightToken>): HighlightToken[][] {
        const index = buildHighlightIndex(highlights)

        return String(template ?? '')
            .split('\n\n')
            .map(paragraph => {
                const segments: HighlightToken[] = []

                paragraph
                    .split(/\{(\w+)\}/)
                    .forEach((part, i) => {
                        if (i % 2 === 1) {
                            const token = highlights[part]
                            segments.push(token ? { ...token } : { text: `{${part}}` })
                            return
                        }

                        if (part) segments.push(...tokenizeText(part, index))
                    })

                return segments
            })
            .filter(paragraph => paragraph.length > 0)
    }

    return { parse }
}
