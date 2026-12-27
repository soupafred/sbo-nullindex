<script setup lang="ts">
/*
 * Page Not Found, signed out: logo and language switch on top, the pixel "404", a title, one
 * line on what may have happened, then Go To Home and Back. Back returns to the previous page
 * when there is one in this tab, else goes home.
 * Not Ready Yet is the same page for a site page that isn't built: pixel "SOON", and the line
 * names the page.
 */
const { sitePage = undefined } = defineProps<{ sitePage?: SitePage }>()
const { t } = useI18n()
const router = useRouter()

const title = computed(() => sitePage ? t('notReady.title') : t('notFound.title'))
const text = computed(() => sitePage ? t('notReady.text', { page: t(`sitePages.${sitePage}`) }) : t('notFound.text'))

useHead({ title: () => title.value })

function goHome() {
  clearError({ redirect: '/' })
}

function back() {
  if (!window.history.state?.back) return goHome()
  const stop = router.afterEach(() => {
    stop()
    clearError()
  })
  router.back()
}
</script>

<template>
  <div class="not-found">
    <header class="bar">
      <NuxtLink
        to="/"
        class="home"
        :aria-label="t('app.name')"
        @click.prevent="goHome"
      >
        <AppLogo :height="28" />
      </NuxtLink>
      <LanguageSwitch />
    </header>
    <main class="content">
      <NotFoundPixelWord :word="sitePage ? 'SOON' : '404'" />
      <div class="text">
        <h1 class="type-heading-xl">
          {{ title }}
        </h1>
        <p>{{ text }}</p>
      </div>
      <div class="actions">
        <UiButton @click="goHome">
          {{ t('notFound.goHome') }}
        </UiButton>
        <UiButton
          variant="secondary"
          @click="back"
        >
          {{ t('navigation.back') }}
        </UiButton>
      </div>
    </main>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  background: var(--bg-canvas);
  color: var(--text-primary);
}
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  width: min(1216px, 100% - 2 * var(--space-24));
  height: 64px;
  margin-inline: auto;
}
.home { display: block; border-radius: var(--radius-xs); }
.content {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-24);
  padding: var(--space-32) var(--space-24) 64px;
  text-align: center;
}
.text { display: flex; flex-direction: column; gap: var(--space-8); }
h1, p { margin: 0; }
p { color: var(--text-secondary); font: var(--type-body-lg); }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-8); }

@media (min-width: 1024px) {
  .bar { width: min(1216px, 100% - 2 * var(--space-32)); }
}
</style>
