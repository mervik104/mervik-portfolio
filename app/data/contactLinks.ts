import TelegramIcon from '@/components/icons/TelegramIcon.vue'
import GithubIcon from '@/components/icons/GithubIcon.vue'
import MailIcon from '@/components/icons/MailIcon.vue'
import { GITHUB, MAIL, TELEGRAM } from './contacts'

export const CONTACT_LINKS = [
    { key: 'contacts.telegram', href: TELEGRAM, icon: TelegramIcon },
    { key: 'contacts.github', href: GITHUB, icon: GithubIcon },
    { key: 'contacts.mail', href: MAIL, icon: MailIcon },
]
