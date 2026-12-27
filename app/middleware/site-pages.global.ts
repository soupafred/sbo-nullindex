// A reserved site path (see utils/sitePages.ts) would otherwise match /:companyId. Until its
// page exists it is Not Found, like any other unknown URL.
export default defineNuxtRouteMiddleware((to) => {
  const companyId = to.params.companyId
  if (typeof companyId === 'string' && RESERVED_SEGMENTS.has(companyId)) {
    return abortNavigation(createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true }))
  }
})
