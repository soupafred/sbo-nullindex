<script setup lang="ts">
// Figma › Pages › Auth 08.
definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { user, companies } = useSession()
useHead({ title: () => t('auth.companies.title') })
</script>

<template>
  <AuthPanel
    compact
    :title="t('auth.companies.title')"
    :text="t('auth.companies.text', { count: companies.length }, companies.length)"
  >
    <ul>
      <li
        v-for="c in companies"
        :key="c.id"
      >
        <NuxtLink :to="`/${c.id}`">
          <UiAvatar
            :name="c.name"
            kind="company"
          />
          <span class="text">
            <span class="name">{{ c.name }}</span>
            <span class="services">
              <UiTag
                v-for="s in c.services"
                :key="s"
              >{{ t(`service.${s}`) }}</UiTag>
            </span>
          </span>
          <span class="role">{{ t(`role.${c.role}`) }}</span>
          <Icon
            :name="ICONS.chevronRight"
            size="16"
            class="chevron"
          />
        </NuxtLink>
      </li>
    </ul>
    <div class="account">
      <span>{{ t('auth.companies.signedInAs', { email: user.email }) }}</span>
      <AuthSignOut />
    </div>
  </AuthPanel>
</template>

<style scoped>
ul {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  background: var(--bg-raised);
  list-style: none;
}
li + li { border-top: 1px solid var(--border-default); }
a {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  padding: var(--space-12) var(--space-16);
  color: var(--text-primary);
  text-decoration: none;
}
a:hover { background: var(--bg-surface); }
/* The list clips its corners, so the focus ring goes inside the row. */
a:focus-visible { box-shadow: inset 0 0 0 2px var(--border-focus-ring); }
.text { display: flex; flex: 1; flex-direction: column; gap: var(--space-4); min-width: 0; }
.name { font: var(--type-label-lg-strong); overflow-wrap: anywhere; }
.services { display: flex; flex-wrap: wrap; gap: var(--space-4); }
.role { color: var(--text-secondary); font: var(--type-body-sm); }
.chevron { flex: none; color: var(--text-secondary); }
.account {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4) var(--space-8);
  color: var(--text-secondary);
  font: var(--type-body-sm);
}
.account span { overflow-wrap: anywhere; }
</style>
