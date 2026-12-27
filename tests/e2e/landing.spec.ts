import { expect, test } from '@nuxt/test-utils/playwright'

test('landing links to sign in and to site pages that are not built yet', async ({ page, goto }) => {
  await goto('/', { waitUntil: 'hydration' })
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every event starts with Something.')
  await expect(page.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/auth/sign-in')

  await page.getByRole('link', { name: 'Pricing' }).click()
  await expect(page).toHaveURL(/\/pricing$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page Not Found')

  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every event starts with Something.')
})

for (const path of ['/pricing', '/how-it-works', '/no/such/page', '/acme/unknown']) {
  test(`${path} is Not Found with a 404 status`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page Not Found')
  })
}

test('Go To Home leaves the Not Found page', async ({ page, goto }) => {
  await goto('/no/such/page', { waitUntil: 'hydration' })
  await page.getByRole('button', { name: 'Go To Home' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every event starts with Something.')
})
