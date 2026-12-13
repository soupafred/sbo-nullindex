<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
// Company-scoped links only exist once a company is in the URL.
const companyId = computed(() => route.params.companyId as string | undefined)
</script>

<template>
  <div>
    <header>
      <nav :aria-label="t('nav.main')">
        <NuxtLink to="/">
          {{ t('app.name') }}
        </NuxtLink>
        <template v-if="companyId">
          <NuxtLink :to="`/${companyId}`">
            <Icon
              :name="ICONS.overview"
              size="20"
            />
            {{ t('nav.dashboard') }}
          </NuxtLink>
          <NuxtLink
            v-for="m in COMPANY_MODULES"
            :key="m.key"
            :to="`/${companyId}/${m.key}`"
          >
            <Icon
              :name="m.icon"
              size="20"
            />
            {{ t(`nav.${m.key}`) }}
          </NuxtLink>
        </template>
      </nav>
      <PreferenceControls />
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>
