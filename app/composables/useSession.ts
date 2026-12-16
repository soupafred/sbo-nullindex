import type { Company, SessionUser } from '~/types/Company'

/*
 * PLACEHOLDER: there is no auth yet. This is the sample data from the approved auth screens.
 * signIn never contacts Google and no route is guarded. Replace once the auth schema is decided.
 */
const SAMPLE_USER: SessionUser = { name: 'Sokha Chan', email: 'sokha@angkorevents.com.kh' }
const SAMPLE_ACCOUNT: SessionUser = { name: 'Sokha K', email: 'sokha.k@gmail.com' }
const SAMPLE_SIGN_IN_ERROR = { code: 'AUTH-502', at: '2026-12-14T09:58:00Z' }

const SAMPLE_COMPANIES: Company[] = [
  { id: 'angkor-events', name: 'Angkor Events', role: 'admin', services: ['ticket', 'coupon'] },
  { id: 'mekong-coffee', name: 'Mekong Coffee Co.', role: 'manager', services: ['coupon'] },
  { id: 'sabay-retail', name: 'Sabay Retail Group', role: 'viewer', services: ['ticket', 'coupon'] },
]

export function useSession() {
  return {
    user: SAMPLE_USER,
    companies: SAMPLE_COMPANIES,
    /** Signed in with Google, but not able to use the product yet. */
    account: SAMPLE_ACCOUNT,
    signInError: SAMPLE_SIGN_IN_ERROR,
    async signIn() {
      await navigateTo('/auth/sign-in?status=signing-in')
      await new Promise(resolve => setTimeout(resolve, 1000))
      await navigateTo('/auth/companies', { replace: true })
    },
    signOut: () => navigateTo('/auth/sign-in?status=signed-out'),
  }
}
