<script setup lang="ts">
// Any URL that matches no route shows the Not Found page (error.vue) with a 404 status.
throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
</script>

<template>
  <div />
</template>
