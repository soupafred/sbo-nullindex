<script setup lang="ts">
/*
 * Landing page. The top bar and the hero are dark in both themes, then the stats strip, a
 * dark call-to-action band and the footer on the page canvas. In dark mode the page is raised
 * and the hero, stats strip and band become bordered inset panels on the canvas color.
 * Mobile-first: from tablet (768) the services sit side by side and the stats are 2 × 2; from
 * 1024 the top links join the bar and the stats and the band go in one row; from 1280 the
 * hero copy and the services sit side by side.
 * Sign In and Get Started open sign in (Google sign-in creates the account too). Other links
 * go to site pages that show Not Found until they are built (utils/sitePages.ts).
 */
definePageMeta({ layout: false })
useHead({ title: '' })

const { t } = useI18n()
const year = new Date().getFullYear()
const SIGN_IN = '/auth/sign-in'

const links = computed(() => [
  { to: SITE_PAGES.ticket, label: t('service.ticket') },
  { to: SITE_PAGES.coupon, label: t('service.coupon') },
  { to: SITE_PAGES.pricing, label: t('landing.nav.pricing') },
  { to: SITE_PAGES.contact, label: t('landing.nav.contact') },
])

const services = computed(() => [
  { key: 'ticket', name: t('service.ticket'), text: t('landing.services.ticket') },
  { key: 'coupon', name: t('service.coupon'), text: t('landing.services.coupon') },
])

// No figures yet: each number shows as a skeleton until real values are given.
const stats = computed(() => [
  { key: 'eventsRun', label: t('landing.stats.eventsRun') },
  { key: 'ticketsScanned', label: t('landing.stats.ticketsScanned') },
  { key: 'couponsRedeemed', label: t('landing.stats.couponsRedeemed') },
  { key: 'companies', label: t('landing.stats.companies') },
])
</script>

<template>
  <div class="landing">
    <header
      class="top"
      data-theme="dark"
    >
      <div class="container bar">
        <NuxtLink
          to="/"
          class="home"
          :aria-label="t('app.name')"
        >
          <AppLogo :height="28" />
        </NuxtLink>
        <nav class="links">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
        <div class="bar-actions">
          <LanguageSwitch />
          <UiButton
            variant="ghost"
            :to="SIGN_IN"
          >
            {{ t('landing.signIn') }}
          </UiButton>
          <UiButton :to="SIGN_IN">
            {{ t('landing.getStarted') }}
          </UiButton>
        </div>
      </div>
    </header>

    <main>
      <section
        class="hero"
        data-theme="dark"
      >
        <div class="container hero-body">
          <div class="copy">
            <span class="mark" />
            <!-- Brand copy: tagline and subline always on their own lines, never merged. -->
            <h1 class="type-heading-2xl">
              {{ t('app.tagline') }}
            </h1>
            <p class="lead">
              {{ t('app.subline') }}
            </p>
            <div class="buttons">
              <UiButton :to="SIGN_IN">
                {{ t('landing.getStarted') }}
              </UiButton>
              <UiButton
                variant="outline"
                :to="SITE_PAGES.howItWorks"
              >
                {{ t('landing.howItWorks') }}
              </UiButton>
            </div>
          </div>
          <section
            class="services"
            aria-labelledby="services-title"
          >
            <div class="section-head">
              <p class="type-mono-label eyebrow">
                {{ t('landing.services.eyebrow') }}
              </p>
              <h2
                id="services-title"
                class="type-heading-xl"
              >
                {{ t('landing.services.title') }}
              </h2>
            </div>
            <div class="cards">
              <LandingServiceCard
                v-for="(service, i) in services"
                :key="service.key"
                :eyebrow="t('landing.services.number', { n: String(i + 1).padStart(2, '0') })"
                :name="service.name"
                :text="service.text"
              />
            </div>
          </section>
        </div>
      </section>

      <div class="container closing">
        <div class="stats">
          <LandingStatCell
            v-for="stat in stats"
            :key="stat.key"
            :label="stat.label"
          />
        </div>
        <section
          class="band"
          data-theme="dark"
          aria-labelledby="band-title"
        >
          <div class="band-copy">
            <span class="mark" />
            <h2
              id="band-title"
              class="type-heading-xl"
            >
              {{ t('landing.cta.title') }}
            </h2>
            <p class="lead">
              {{ t('landing.cta.text') }}
            </p>
          </div>
          <div class="buttons">
            <UiButton
              variant="outline"
              :to="SITE_PAGES.contact"
            >
              {{ t('landing.cta.contactSales') }}
            </UiButton>
            <UiButton :to="SIGN_IN">
              {{ t('landing.getStarted') }}
            </UiButton>
          </div>
        </section>
      </div>
    </main>

    <footer class="footer">
      <div class="container footer-row">
        <AppLogo :height="24" />
        <span>© {{ year }} {{ t('app.name') }}</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.landing { display: flex; flex-direction: column; min-height: 100dvh; background: var(--bg-canvas); color: var(--text-primary); }
.container { width: min(1216px, 100% - 2 * var(--space-24)); margin-inline: auto; }
h1, h2, p { margin: 0; }
.lead { color: var(--text-secondary); font: var(--type-body-lg); }
.mark { width: var(--space-32); height: var(--space-4); border-radius: 2px; background: var(--accent-default); }
.buttons { display: flex; flex-wrap: wrap; gap: var(--space-12); }

/* Top bar: links wrap to their own row until 1024. */
.top, .hero { background: var(--bg-canvas); color: var(--text-primary); }
.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; column-gap: var(--space-24); min-height: 64px; }
.home { display: block; border-radius: var(--radius-xs); }
.links { display: flex; flex-wrap: wrap; order: 3; gap: var(--space-24); width: 100%; padding-bottom: var(--space-16); }
.links a { border-radius: var(--radius-xs); color: var(--text-secondary); font: var(--type-label-md); text-decoration: none; transition: color var(--duration-fast) var(--easing-standard); }
.links a:hover { color: var(--text-primary); }
.bar-actions { display: flex; align-items: center; gap: var(--space-8); min-height: 64px; }

/* Hero: copy above the services until 1280. */
.hero { padding-bottom: 96px; }
.hero-body { display: flex; flex-direction: column; gap: var(--space-48); padding-top: 72px; }
.copy { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-16); max-width: 560px; }
.copy .mark { margin-bottom: var(--space-8); }
.copy .buttons { padding-top: var(--space-16); }
.services { display: flex; flex-direction: column; gap: var(--space-24); min-width: 0; }
.section-head { display: flex; flex-direction: column; gap: var(--space-8); }
.eyebrow { color: var(--text-secondary); }
.cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-16); }

/* Closing: stats strip and the call-to-action band. */
.closing { display: flex; flex-direction: column; gap: var(--space-24); padding: 72px 0 80px; }
.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  background: var(--border-default);
  box-shadow: var(--elevation-sm);
}
.band { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-24); padding: var(--space-40); border-radius: var(--radius-lg); background: var(--bg-canvas); color: var(--text-primary); }
.band-copy { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-8); }
.band-copy .mark { margin-bottom: var(--space-12); }

.footer { margin-top: auto; border-top: 1px solid var(--border-default); background: var(--bg-raised); }
.footer-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-16); min-height: 72px; color: var(--text-secondary); font: var(--type-label-md); }

/*
 * Dark mode (whole page): the page is raised, and the hero, stats strip and band are inset
 * panels on the canvas color with a border. Light mode keeps the canvas page above.
 */
:root[data-theme="dark"] .landing { background: var(--bg-raised); }
:root[data-theme="dark"] .hero { border-bottom: 1px solid var(--border-default); }
:root[data-theme="dark"] .stats { --stat-cell-bg: var(--bg-canvas); }
:root[data-theme="dark"] .band { border: 1px solid var(--border-default); }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) .landing { background: var(--bg-raised); }
  :root:not([data-theme]) .hero { border-bottom: 1px solid var(--border-default); }
  :root:not([data-theme]) .stats { --stat-cell-bg: var(--bg-canvas); }
  :root:not([data-theme]) .band { border: 1px solid var(--border-default); }
}

@media (min-width: 1024px) {
  .container { width: min(1216px, 100% - 2 * var(--space-32)); }
  .bar { flex-wrap: nowrap; height: 64px; }
  .links { order: 0; width: auto; padding-bottom: 0; }
  .stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .band { flex-direction: row; align-items: center; justify-content: space-between; padding: 56px; }
  .band .buttons { flex: none; }
}
@media (min-width: 1280px) {
  .hero-body { flex-direction: row; align-items: center; gap: 56px; }
  .copy { flex: none; width: 400px; }
  .services { flex: 1; }
}
</style>
