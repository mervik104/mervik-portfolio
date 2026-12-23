import { loadGsap } from '@/composables/useMotion'
import type { HeroTech, HeroTechSize } from '@/data/heroTech'

export type HeroTechCloudOptions = {
    interactive?: boolean
    animate?: boolean
}

export type HeroTechCloud = {
    destroy: () => void
}

type BubbleEntry = {
    el: HTMLElement
    radius: number
    baseX: number
    baseY: number
    x: number
    y: number
    z: number
    phase: number
    speed: number
    ampX: number
    ampY: number
    vx: number
    vy: number
    index: number
}

const NS = 'http://www.w3.org/2000/svg'
const MAX_TILT = 10

const SIZE_FRACTION: Record<HeroTechSize, number> = {
    large: 0.15,
    medium: 0.115,
    small: 0.085,
}

// Проценты от контейнера. Порядок совпадает с HERO_TECH:
// 4 крупных, 5 средних, 6 малых.
const BASE_POSITIONS: Array<[number, number]> = [
    [30, 30],
    [70, 28],
    [30, 68],
    [72, 70],

    [12, 50],
    [88, 52],
    [50, 13],
    [48, 88],
    [50, 50],

    [13, 20],
    [87, 20],
    [13, 80],
    [87, 80],
    [24, 7],
    [76, 94],
]

function buildPairs() {
    const pairs: Array<[number, number]> = []
    const seen = new Set<string>()

    BASE_POSITIONS.forEach((point, index) => {
        const nearest = BASE_POSITIONS
            .map((other, otherIndex) => ({
                index: otherIndex,
                distance: Math.hypot(point[0] - other[0], point[1] - other[1]),
            }))
            .filter(item => item.index !== index)
            .sort((a, b) => a.distance - b.distance)
            .slice(0, 2)

        nearest.forEach(({ index: otherIndex }) => {
            const a = Math.min(index, otherIndex)
            const b = Math.max(index, otherIndex)
            const key = `${a}-${b}`

            if (seen.has(key)) return
            seen.add(key)
            pairs.push([a, b])
        })
    })

    return pairs
}

export async function createHeroTechCloud(
    root: HTMLElement,
    techs: HeroTech[],
    options: HeroTechCloudOptions = {},
): Promise<HeroTechCloud | null> {
    const bubbleEls = Array.from(root.querySelectorAll<HTMLElement>('[data-bubble]'))
    const lineSvg = root.querySelector<SVGSVGElement>('[data-lines]')
    const stage = root.parentElement ?? root

    if (bubbleEls.length !== techs.length || !lineSvg) return null

    const { interactive = true, animate = true } = options
    const pairs = buildPairs()

    let gsap: Awaited<ReturnType<typeof loadGsap>>['gsap'] | null = null

    const entries: BubbleEntry[] = bubbleEls.map((el, index) => ({
            el,
            radius: 0,
            baseX: 0,
            baseY: 0,
            x: 0,
            y: 0,
            z: ((index % 5) - 2) * 8,
            phase: index * 1.7,
            speed: 0.5 + (index % 4) * 0.12,
            ampX: 4 + (index % 3) * 1.5,
            ampY: 5 + (index % 4) * 1.5,
            vx: 0,
            vy: 0,
            index,
    }))

    let width = 0
    let height = 0
    let lineEls: SVGLineElement[] = []

    function createLines() {
        lineSvg!.replaceChildren()
        lineEls = pairs.map(() => {
            const line = document.createElementNS(NS, 'line')
            lineSvg!.appendChild(line)
            return line
        })
    }

    function updateLayout() {
        const rect = stage.getBoundingClientRect()
        width = Math.max(1, rect.width)
        height = Math.max(1, rect.height)
        const unit = Math.min(width, height)

        lineSvg!.setAttribute('viewBox', `0 0 ${width} ${height}`)
        lineSvg!.setAttribute('preserveAspectRatio', 'none')

        entries.forEach((entry, index) => {
            const tech = techs[index]
            if (!tech) return

            const position = BASE_POSITIONS[index] ?? [50, 50]
            const diameter = unit * SIZE_FRACTION[tech.size]

            entry.radius = diameter / 2
            entry.baseX = width * (position[0] / 100)
            entry.baseY = height * (position[1] / 100)
            entry.x = entry.baseX
            entry.y = entry.baseY
            entry.el.style.width = `${diameter}px`
            entry.el.style.height = `${diameter}px`
        })

        if (!lineEls.length) createLines()
    }

    function updateLines() {
        lineEls.forEach((line, index) => {
            const pair = pairs[index]
            if (!pair) return

            const from = entries[pair[0]]
            const to = entries[pair[1]]
            if (!from || !to) return

            line.setAttribute('x1', `${from.x}`)
            line.setAttribute('y1', `${from.y}`)
            line.setAttribute('x2', `${to.x}`)
            line.setAttribute('y2', `${to.y}`)

            const active = hoveredIndex >= 0
                && (pair[0] === hoveredIndex || pair[1] === hoveredIndex)

            line.classList.toggle('is-active', active)
        })
    }

    function applyBubbles() {
        entries.forEach(entry => {
            entry.el.style.transform = `translate3d(${entry.x - entry.radius}px, ${entry.y - entry.radius}px, ${entry.z}px)`
        })
        updateLines()
    }

    let targetTiltX = 0
    let targetTiltY = 0
    let tiltX = 0
    let tiltY = 0
    let targetShiftX = 0
    let targetShiftY = 0
    let shiftX = 0
    let shiftY = 0
    let pointerX = 0
    let pointerY = 0
    let pointerActive = false
    let hoveredIndex = -1
    let lastTime = 0

    const clamp = (value: number, min: number, max: number) =>
        Math.min(max, Math.max(min, value))

    const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return

        const rect = stage.getBoundingClientRect()
        pointerX = event.clientX - rect.left
        pointerY = event.clientY - rect.top

        const nx = pointerX / Math.max(1, rect.width) - 0.5
        const ny = pointerY / Math.max(1, rect.height) - 0.5

        targetTiltY = nx * MAX_TILT * 2
        targetTiltX = -ny * MAX_TILT * 2
        targetShiftX = nx * 10
        targetShiftY = ny * 8
        pointerActive = true

        let nextHovered = -1
        for (let index = 0; index < entries.length; index += 1) {
            const entry = entries[index]
            if (!entry) continue

            const dx = entry.x - pointerX
            const dy = entry.y - pointerY

            if (Math.hypot(dx, dy) <= entry.radius + 4) {
                nextHovered = index
                break
            }
        }

        if (hoveredIndex !== nextHovered) {
            hoveredIndex = nextHovered
            entries.forEach((entry, index) => {
                entry.el.classList.toggle('is-hovered', index === hoveredIndex)
            })
        }

    }

    const onPointerLeave = () => {
        pointerActive = false
        hoveredIndex = -1
        targetTiltX = 0
        targetTiltY = 0
        targetShiftX = 0
        targetShiftY = 0
        entries.forEach(entry => entry.el.classList.remove('is-hovered'))
    }

    const frame = (time: number) => {
        tiltX += (targetTiltX - tiltX) * 0.06
        tiltY += (targetTiltY - tiltY) * 0.06
        shiftX += (targetShiftX - shiftX) * 0.05
        shiftY += (targetShiftY - shiftY) * 0.05

        root.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`

        const delta = lastTime
            ? Math.min(2, Math.max(0.2, (time - lastTime) * 60))
            : 1
        lastTime = time

        const influence = 125
        const stiffness = 0.035
        const damping = Math.pow(0.88, delta)

        entries.forEach(entry => {
            const orbitX = entry.baseX + Math.sin(time * entry.speed + entry.phase) * entry.ampX
            const orbitY = entry.baseY + Math.cos(time * entry.speed * 0.9 + entry.phase) * entry.ampY

            let ax = (orbitX - entry.x) * stiffness
            let ay = (orbitY - entry.y) * stiffness

            if (pointerActive && entry.index !== hoveredIndex) {
                const dx = entry.x - pointerX
                const dy = entry.y - pointerY
                const distance = Math.hypot(dx, dy)

                if (distance > 0.001 && distance < influence) {
                    const force = Math.pow(1 - distance / influence, 2) * 4.2
                    ax += (dx / distance) * force
                    ay += (dy / distance) * force
                }
            }

            entry.vx = (entry.vx + ax * delta) * damping
            entry.vy = (entry.vy + ay * delta) * damping
            entry.x += entry.vx * delta
            entry.y += entry.vy * delta
        })

        // Простая collision avoidance: не даём плашкам наезжать друг на друга.
        for (let iteration = 0; iteration < 3; iteration += 1) {
            for (let i = 0; i < entries.length; i += 1) {
                for (let j = i + 1; j < entries.length; j += 1) {
                    const a = entries[i]
                    const b = entries[j]
                    if (!a || !b) continue

                    const dx = b.x - a.x
                    const dy = b.y - a.y
                    const distance = Math.hypot(dx, dy)
                    const minDistance = a.radius + b.radius + 5

                    if (distance >= minDistance) continue

                    const safeDistance = distance || 0.001
                    const push = (minDistance - safeDistance) / 2
                    const nx = dx / safeDistance
                    const ny = dy / safeDistance

                    a.x -= nx * push
                    a.y -= ny * push
                    b.x += nx * push
                    b.y += ny * push

                    a.vx -= nx * push * 0.35
                    a.vy -= ny * push * 0.35
                    b.vx += nx * push * 0.35
                    b.vy += ny * push * 0.35
                }
            }
        }

        entries.forEach(entry => {
            entry.x = clamp(entry.x, entry.radius + 4, width - entry.radius - 4)
            entry.y = clamp(entry.y, entry.radius + 4, height - entry.radius - 4)
        })

        applyBubbles()
    }

    updateLayout()
    applyBubbles()

    const onClick = (event: MouseEvent) => {
        const rect = stage.getBoundingClientRect()
        const clickX = event.clientX - rect.left
        const clickY = event.clientY - rect.top
        const influence = 170

        entries.forEach(entry => {
            const dx = entry.x - clickX
            const dy = entry.y - clickY
            const distance = Math.hypot(dx, dy)

            if (distance <= 0.001 || distance >= influence) return

            const force = Math.pow(1 - distance / influence, 2) * 14
            entry.vx += (dx / distance) * force
            entry.vy += (dy / distance) * force
        })
    }

    if (interactive) {
        stage.addEventListener('pointermove', onPointerMove, { passive: true })
        stage.addEventListener('pointerleave', onPointerLeave)
        stage.addEventListener('click', onClick)
    }

    const resizeObserver = new ResizeObserver(() => {
        updateLayout()
        if (!animate) applyBubbles()
    })
    resizeObserver.observe(stage)

    if (animate) {
        gsap = (await loadGsap()).gsap
    }

    if (animate && gsap) {
        gsap.ticker.add(frame)
    }

    const destroy = () => {
        if (animate && gsap) gsap.ticker.remove(frame)

        if (interactive) {
            stage.removeEventListener('pointermove', onPointerMove)
            stage.removeEventListener('pointerleave', onPointerLeave)
            stage.removeEventListener('click', onClick)
        }

        resizeObserver.disconnect()
    }

    return { destroy }
}
