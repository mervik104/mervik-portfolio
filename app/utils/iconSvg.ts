export function parseSvgViewBox(svg: string) {
    const match = svg.match(/viewBox="([^"]+)"/i)
    const values = match?.[1]
        ?.trim()
        .split(/[\s,]+/)
        .map(value => Number(value))

    if (!values || values.length < 4) return { width: 256, height: 256 }

    const width = values[2] ?? 0
    const height = values[3] ?? 0

    return {
        width: width > 0 ? width : 256,
        height: height > 0 ? height : 256,
    }
}

export function stripSvgBackground(svg: string) {
    const { width: viewWidth, height: viewHeight } = parseSvgViewBox(svg)

    return svg.replace(/<rect\b[^>]*>/gi, tag => {
        const width = Number((/width="([\d.]+)"/i.exec(tag) ?? [])[1])
        const height = Number((/height="([\d.]+)"/i.exec(tag) ?? [])[1])

        const isBackground =
            Number.isFinite(width) &&
            Number.isFinite(height) &&
            width >= viewWidth * 0.9 &&
            height >= viewHeight * 0.9

        return isBackground ? '' : tag
    })
}

export function svgToDataUrl(svg: string) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
