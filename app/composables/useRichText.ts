export interface HighlightToken {
    text: string
    class?: string
    href?: string
}

export function useRichText() {
    function parse(template: string, highlights: Record<string, HighlightToken>): HighlightToken[][] {
        return String(template ?? '')
            .split('\n\n')
            .map(paragraph =>
                paragraph
                    .split(/\{(\w+)\}/)
                    .map((part, i) => {
                        if (i % 2 === 1) {
                            const h = highlights[part]
                            return h ? { ...h } : { text: `{${part}}` }
                        }
                        return part === '' ? null : { text: part }
                    })
                    .filter((s): s is HighlightToken => s !== null),
            )
            .filter(p => p.length > 0)
    }

    return { parse }
}
