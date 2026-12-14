<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('nav.coupon') })
</script>

<template>
  <section>
    <h1>{{ t('nav.coupon') }}</h1>
  </section>
</template>
