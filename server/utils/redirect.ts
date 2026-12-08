import type { H3Event } from 'h3'

export function redirectTo(event: H3Event, target: string) {
    return sendRedirect(event, target || '/')
}
