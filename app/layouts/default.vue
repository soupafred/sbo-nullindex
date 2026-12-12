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
        <NuxtLink
          v-if="companyId"
          :to="`/${companyId}/ticket`"
        >
          Tickets
        </NuxtLink>
      </nav>
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>
