<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('nav.ticket') })
</script>

<template>
  <section>
    <h1>{{ t('nav.ticket') }}</h1>
  </section>
</template>
