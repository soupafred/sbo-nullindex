<script setup lang="ts">
const { t } = useI18n()
useHead({ title: '' })
</script>

<template>
  <section>
    <h1>{{ t('app.name') }}</h1>
    <!-- Brand copy: tagline and subline always on their own lines, never merged. -->
    <p>{{ t('app.tagline') }}</p>
    <p>{{ t('app.subline') }}</p>
  </section>
</template>
