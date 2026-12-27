// A reserved site path (see utils/sitePages.ts) would otherwise match /:companyId. Until its
// page exists it is a 404 that shows Not Ready Yet and names the page.
export default defineNuxtRouteMiddleware((to) => {
  const companyId = to.params.companyId
  const sitePage = typeof companyId === 'string' ? sitePageOf(companyId) : undefined
  if (sitePage) {
    return abortNavigation(createError({ statusCode: 404, statusMessage: 'Page Not Ready Yet', data: { sitePage }, fatal: true }))
  }
})
