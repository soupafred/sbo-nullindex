import { expect, test } from '@nuxt/test-utils/playwright'

test('signs in, picks a company and signs out', async ({ page, goto }) => {
  await goto('/auth/sign-in', { waitUntil: 'hydration' })
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Get Started')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Signing You In')

  await expect(page).toHaveURL(/\/auth\/companies$/)
  await expect(page.getByRole('link', { name: /Mekong Coffee Co\./ })).toHaveAttribute('href', '/mekong-coffee')
  await page.getByRole('button', { name: 'Sign Out' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You’re Signed Out')
})

const screens = {
  '/auth': 'Get Started',
  '/auth/sign-in?status=unknown': 'Get Started',
  '/auth/sign-in?status=signing-in': 'Signing You In',
  '/auth/sign-in?status=cancelled': 'Get Started',
  '/auth/sign-in?status=failed': 'Couldn’t Sign You In',
  '/auth/sign-in?status=signed-out': 'You’re Signed Out',
  '/auth/sign-in?status=expired': 'Session Expired',
  '/auth/account?status=pending': 'Your Account Is Almost Ready',
  '/auth/account?status=no-company': 'No Company Yet',
  '/auth/account?status=inactive': 'Account Inactive',
  '/auth/account': 'Get Started',
  '/auth/companies': 'Choose Your Company',
}

for (const locale of ['en-US', 'km']) {
  test.describe(locale, () => {
    test.use({ locale })

    test('every state has its own URL and fits from tablet to desktop', async ({ page, goto }) => {
      test.slow()
      for (const [url, title] of Object.entries(screens)) {
        await goto(url, { waitUntil: 'hydration' })
        if (locale === 'en-US') await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
        for (const width of [768, 834, 1023, 1024, 1180, 1440, 1920]) {
          await page.setViewportSize({ width, height: 900 })
          const overflow = await page.evaluate(() => [...document.querySelectorAll('main, main *')]
            .filter(el => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline' && !el.closest('svg')).map(el => el.className || el.tagName))
          expect(overflow, `${url} at ${width}`).toEqual([])
        }
      }
    })
  })
}
