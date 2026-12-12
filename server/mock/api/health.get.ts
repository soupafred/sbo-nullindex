// Example mock endpoint: GET /api/health
// Mock routes follow Nitro's file-based routing, e.g.
//   server/mock/api/companies/[companyId]/coupons.get.ts → GET /api/companies/:companyId/coupons
export default defineEventHandler(() => ({
  status: 'ok',
  mock: true,
}))
