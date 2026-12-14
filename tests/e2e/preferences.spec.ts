import { expect, test } from '@nuxt/test-utils/playwright'

test.describe('language and theme preferences', () => {
  test('switches language without a reload and remembers it', async ({ page, goto }) => {
    await goto('/acme', { waitUntil: 'hydration' })
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard')

    await page.getByLabel('Language').selectOption('km')

    await expect(page.locator('html')).toHaveAttribute('lang', 'km')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ផ្ទាំងគ្រប់គ្រង')
    await expect(page).toHaveTitle('ផ្ទាំងគ្រប់គ្រង · Something')

    // The choice survives a reload (cookie, rendered by the server).
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'km')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ផ្ទាំងគ្រប់គ្រង')
  })

  test('follows the system theme by default and can force one', async ({ page, goto }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await goto('/acme', { waitUntil: 'hydration' })

    const html = page.locator('html')
    const canvas = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)

    // System (dark OS): no attribute, dark canvas from CSS.
    await expect(html).not.toHaveAttribute('data-theme', /.*/)
    expect(await canvas()).toBe('rgb(15, 17, 18)')

    await page.getByLabel('Theme').selectOption('light')
    await expect(html).toHaveAttribute('data-theme', 'light')
    expect(await canvas()).toBe('rgb(242, 244, 244)')

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'light')

    await page.getByLabel('Theme').selectOption('system')
    await expect(html).not.toHaveAttribute('data-theme', /.*/)
  })
})
