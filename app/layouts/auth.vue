<script setup lang="ts">
// Figma › Pages › Auth: split card (brand panel + content) with the language switch below.
// Mobile-first: one column by default, side by side from tablet (768, our smallest supported
// screen), and the full 880 card from 1024 up.
const { t } = useI18n()
const year = new Date().getFullYear()
</script>

<template>
  <div class="auth">
    <main class="card">
      <!-- The brand panel is dark in both themes. -->
      <div
        class="brand"
        data-theme="dark"
      >
        <AppLogo :height="28" />
        <div class="tagline">
          <span class="mark" />
          <!-- Brand copy: tagline and subline always on their own lines, never merged. -->
          <p class="type-heading-lg">
            {{ t('app.tagline') }}
          </p>
          <p class="subline">
            {{ t('app.subline') }}
          </p>
        </div>
      </div>
      <slot />
    </main>
    <footer>
      <LanguageSwitch />
      <span>© {{ year }} {{ t('app.name') }}</span>
    </footer>
  </div>
</template>

<style scoped>
.auth {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-24);
  min-height: 100dvh;
  padding: var(--space-16);
}
.card {
  display: grid;
  width: 100%;
  max-width: 480px;
  overflow: hidden;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  background: var(--bg-raised);
  box-shadow: var(--elevation-sm);
}
.brand {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-32);
  padding: var(--space-24);
  background: var(--bg-canvas);
  color: var(--text-primary);
}
.brand :deep(.app-logo) { align-self: flex-start; }
.tagline { display: flex; flex-direction: column; gap: var(--space-12); }
.mark { width: var(--space-32); height: var(--space-4); border-radius: var(--radius-full); background: var(--accent-default); }
p { margin: 0; }
.subline { color: var(--text-secondary); }
footer { display: flex; align-items: center; gap: var(--space-16); color: var(--text-secondary); font: var(--type-body-xs); }

@media (min-width: 768px) {
  .auth { padding: var(--space-24); }
  .card { grid-template-columns: minmax(0, 400fr) minmax(0, 478fr); max-width: 880px; min-height: 520px; }
  .brand { padding: var(--space-32); }
}
@media (min-width: 1024px) {
  .brand { padding: var(--space-40); }
}
</style>
