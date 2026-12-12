<script setup lang="ts">
// A company has no home page yet; send it to its current module.
const companyId = useRoute().params.companyId as string
await navigateTo(`/${companyId}/ticket`, { replace: true })
</script>

<template>
  <div />
</template>
