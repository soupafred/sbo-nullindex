<script setup lang="ts">
const route = useRoute()
// Company-scoped links only exist once a company is in the URL.
const companyId = computed(() => route.params.companyId as string | undefined)
</script>

<template>
  <div>
    <header>
      <nav>
        <NuxtLink to="/">
          Something
        </NuxtLink>
        <template v-if="companyId">
          <NuxtLink :to="`/${companyId}`">
            Dashboard
          </NuxtLink>
          <NuxtLink
            v-for="m in COMPANY_MODULES"
            :key="m.key"
            :to="`/${companyId}/${m.key}`"
          >
            {{ m.label }}
          </NuxtLink>
        </template>
      </nav>
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>
