<script setup lang="ts">
import type { AppLocale } from '~/utils/format'

// Auth: sign in, signing in, cancelled, failed, signed out and session expired. The state is
// in the URL (?status=…), because people arrive in most of them by redirect. Anything unknown
// shows the plain sign-in.
definePageMeta({ layout: 'auth' })

const STATUSES = ['signing-in', 'cancelled', 'failed', 'signed-out', 'expired'] as const

const { t, locale } = useI18n()
const route = useRoute()
const { signIn, signInError } = useSession()

const status = computed(() => STATUSES.find(s => s === route.query.status) ?? 'sign-in')

const heading = computed(() => {
  switch (status.value) {
    case 'signing-in': return { title: t('auth.signingIn.title'), text: t('auth.signingIn.text') }
    case 'failed': return { title: t('auth.failed.title'), text: t('auth.failed.text'), icon: ICONS.error, tone: 'danger' as const }
    case 'signed-out': return { title: t('auth.signedOut.title'), text: t('auth.signedOut.text'), icon: ICONS.check, tone: 'success' as const }
    case 'expired': return { title: t('auth.expired.title'), text: t('auth.expired.text'), icon: ICONS.clock, tone: 'info' as const }
    default: return { title: t('auth.start.title'), text: t('auth.start.text') }
  }
})
useHead({ title: () => heading.value.title })

// Nobody is signed in here, so the time uses the default date and time settings.
const errorTime = computed(() => formatDateTime(signInError.at, { ...DEFAULT_FORMAT_SETTINGS, locale: locale.value as AppLocale }))
</script>

<template>
  <AuthPanel
    v-bind="heading"
    :aria-busy="status === 'signing-in' || undefined"
  >
    <template
      v-if="status === 'signing-in'"
      #lead
    >
      <UiSpinner />
    </template>

    <template v-if="status === 'failed'">
      <dl>
        <dt>{{ t('auth.failed.code') }}</dt>
        <dd>{{ signInError.code }} · <span class="when">{{ errorTime }}</span></dd>
      </dl>
      <UiButton @click="signIn">
        {{ t('auth.failed.retry') }}
      </UiButton>
      <p class="hint">
        {{ t('auth.failed.hint') }}
      </p>
    </template>

    <template v-else-if="status !== 'signing-in'">
      <UiAlert
        v-if="status === 'cancelled'"
        :title="t('auth.cancelled.title')"
        :text="t('auth.cancelled.text')"
      />
      <AuthGoogleButton @click="signIn" />
      <AuthTerms v-if="status === 'sign-in' || status === 'cancelled'" />
    </template>
  </AuthPanel>
</template>

<style scoped>
dl {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4) var(--space-12);
  margin: 0;
  padding: var(--space-12);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
}
dt { color: var(--text-secondary); font: var(--type-label-sm); }
dd { margin: 0; font: var(--type-mono-code-sm); }
/* DM Mono has no Khmer: the Khmer month name and the time beside it use the Khmer text style. */
.when:lang(km) { font: var(--type-body-xs); }
.hint { margin: 0; color: var(--text-secondary); font: var(--type-body-xs); }
</style>
