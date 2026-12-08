<template>
    <section ref="rootEl" data-gsap-pending class="mb-16 md:mb-12">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ContactItem v-for="contact in CONTACT_LINKS" :href="contact.href" :icon="contact.icon" :text="t(contact.key)"
                :key="contact.key" />
        </div>
    </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { CONTACT_LINKS } from '@/data/contactLinks'
import ContactItem from './ContactItem.vue';
import { useGsapScene } from '@/composables/useGsapScene'
import { createContactsScene } from '@/animations/contacts'

const { t } = useI18n()

const rootEl = ref<HTMLElement | null>(null)
const scene = createContactsScene({ root: rootEl })

useGsapScene({ root: rootEl, scene })
</script>
