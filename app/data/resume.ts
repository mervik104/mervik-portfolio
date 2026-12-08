import { content } from './content'

export interface ResumeData {
    role: string
    phone: string
    workFormat: string
    timezone: string
    englishLevel: string
    summary: string[]
}

export const NAME = content.meta.name
export const BRAND = content.meta.brand
export const PHOTO = content.meta.photo
export const LOGO = content.meta.logo
export const PDF_RU = content.meta.pdfRu
export const PDF_EN = content.meta.pdfEn

const resumeBase = {
    role: content.resume.role,
    phone: content.resume.phone,
    englishLevel: content.resume.englishLevel,
}

export const resumeRu: ResumeData = {
    ...resumeBase,
    workFormat: content.resume.workFormat.ru,
    timezone: content.resume.timezone.ru,
    summary: content.resume.summary.ru,
}

export const resumeEn: ResumeData = {
    ...resumeBase,
    workFormat: content.resume.workFormat.en,
    timezone: content.resume.timezone.en,
    summary: content.resume.summary.en,
}

export function getResume(locale: string): ResumeData {
    return locale === 'en' ? resumeEn : resumeRu
}
