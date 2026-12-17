<script setup lang="ts">
// Auth: signed in with Google, but can't use Something yet (pending, no company, inactive).
definePageMeta({
  layout: 'auth',
  middleware: to => ['pending', 'no-company', 'inactive'].includes(String(to.query.status)) ? undefined : navigateTo('/auth/sign-in'),
})

const { t } = useI18n()
const route = useRoute()
const { account } = useSession()

const screen = computed(() => {
  switch (route.query.status) {
    case 'no-company': return { key: 'noCompany', icon: ICONS.company, tone: 'neutral', badge: 'success' } as const
    case 'inactive': return { key: 'inactive', icon: ICONS.warning, tone: 'warning', badge: 'neutral' } as const
    default: return { key: 'pending', icon: ICONS.clock, tone: 'info', badge: 'warning' } as const
  }
})
useHead({ title: () => t(`auth.${screen.value.key}.title`) })

// The account status comes from the server, so loading the page again is the check.
const checkAgain = () => reloadNuxtApp({ force: true })
</script>

<template>
  <AuthPanel
    :title="t(`auth.${screen.key}.title`)"
    :text="t(`auth.${screen.key}.text`)"
    :icon="screen.icon"
    :tone="screen.tone"
  >
    <div class="account">
      <UiAvatar
        :name="account.name"
        kind="person"
      />
      <div class="text">
        <span class="email">{{ account.email }}</span>
        <span class="provider">{{ t('auth.googleAccount') }}</span>
      </div>
      <UiBadge :kind="screen.badge">
        {{ t(`auth.${screen.key}.badge`) }}
      </UiBadge>
    </div>
    <p v-if="screen.key === 'pending'">
      {{ t('auth.pending.note') }}
    </p>
    <UiButton
      variant="outline"
      @click="checkAgain"
    >
      {{ t('auth.checkAgain') }}
    </UiButton>
    <AuthSignOut />
  </AuthPanel>
</template>

<style scoped>
.account {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  padding: var(--space-12);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
}
.text { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.email { font: var(--type-label-lg); overflow-wrap: anywhere; }
.provider { color: var(--text-secondary); font: var(--type-body-xs); }
p { margin: 0; color: var(--text-secondary); }
</style>
