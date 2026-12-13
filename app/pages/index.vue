<script setup lang="ts">
const { t } = useI18n()
useHead({ title: '' })
</script>

<template>
  <section>
    <h1>{{ t('app.name') }}</h1>
    <p>{{ t('app.tagline') }}</p>
  </section>
</template>
