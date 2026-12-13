<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('nav.dashboard') })

const route = useRoute()
const companyId = computed(() => route.params.companyId as string)

// ?module=<key> narrows the dashboard to one module; missing or unknown shows all.
const selected = computed(() => {
  const value = route.query.module
  return isCompanyModuleKey(value) ? value : null
})

const visibleModules = computed(() =>
  selected.value ? COMPANY_MODULES.filter(m => m.key === selected.value) : COMPANY_MODULES,
)
</script>

<template>
  <section>
    <h1>{{ t('nav.dashboard') }}</h1>

    <nav :aria-label="t('dashboard.filterLabel')">
      <NuxtLink
        :to="{ query: {} }"
        :aria-current="selected === null ? 'page' : undefined"
      >
        {{ t('dashboard.all') }}
      </NuxtLink>
      <NuxtLink
        v-for="m in COMPANY_MODULES"
        :key="m.key"
        :to="{ query: { module: m.key } }"
        :aria-current="selected === m.key ? 'page' : undefined"
      >
        {{ t(`nav.${m.key}`) }}
      </NuxtLink>
    </nav>

    <section
      v-for="m in visibleModules"
      :key="m.key"
      :aria-labelledby="`summary-${m.key}`"
    >
      <h2 :id="`summary-${m.key}`">
        <Icon
          :name="m.icon"
          size="24"
        />
        {{ t(`nav.${m.key}`) }}
      </h2>
      <!-- Summary content pending spec and API. -->
      <NuxtLink :to="`/${companyId}/${m.key}`">
        {{ t('dashboard.open', { module: t(`nav.${m.key}`) }) }}
      </NuxtLink>
    </section>
  </section>
</template>
