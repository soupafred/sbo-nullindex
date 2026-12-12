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
          <NuxtLink :to="`/${companyId}/ticket`">
            Tickets
          </NuxtLink>
          <NuxtLink :to="`/${companyId}/coupon`">
            Coupons
          </NuxtLink>
        </template>
      </nav>
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>
