import { expect, type Page, test } from '@playwright/test'

const importBreeds = async (page: Page) => {
  await page.goto('/')
  await expect(page.getByRole('table')).toBeVisible()
  await page.getByRole('button', { name: 'Start the import' }).click()
  await expect(page.getByRole('progressbar', { name: 'Working' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start the import' })).toBeDisabled()
  await expect(page.getByText('The import is finished. It read 13 breeds.')).toBeVisible()
  await expect(page.getByRole('progressbar', { name: 'Working' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Start the import' })).toBeEnabled()
  await expect(page.getByRole('row').filter({ hasText: 'a <b>hound</b>' })).toContainText('2')
  await expect(page.getByText(/^1.10 of 13$/)).toBeVisible()
}

test('an import fills the table on a wide and on a small screen', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  await page.goto('/')
  await expect(page.getByText('No breeds yet. Start the first import.')).toBeVisible()
  await importBreeds(page)
  await page.screenshot({ path: 'dist/screenshots/breeds.png', fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await importBreeds(page)
  await page.screenshot({ path: 'dist/screenshots/breeds-mobile.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(problems).toEqual([])
})

test('a refused import shows a message', async ({ page }) => {
  await page.route('**/breed-imports', (route) => route.fulfill({ status: 502, json: { code: 'breed-source-failed', message: 'The breed service could not be read.' } }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Start the import' }).click()
  await expect(page.getByRole('alert')).toContainText('The breed service could not be read.')
  await expect(page.getByRole('button', { name: 'Start the import' })).toBeEnabled()
})
