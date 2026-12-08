// Страховка: если какая-то GSAP-сцена не инициализировалась (ошибка,
// отключённый WebGL и т.п.), через несколько секунд показываем контент.
// Реальные тексты никогда не остаются скрытыми навсегда.
export default defineNuxtPlugin(() => {
    if (typeof window === 'undefined') return

    const revealAll = () => {
        document.querySelectorAll('[data-gsap-pending]').forEach(element => {
            element.removeAttribute('data-gsap-pending')
        })
    }

    window.setTimeout(revealAll, 6000)
    window.addEventListener('error', revealAll, { once: true })
})
