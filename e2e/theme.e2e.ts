import { expect, test } from './support'

test.describe('Theme', () => {
  test('Theme wechseln und nach dem Neuladen behalten', async ({ page }) => {
    await page.goto('/')
    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'tokyo-night')
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor))
      .toBe('rgb(26, 27, 38)')

    await page.getByRole('banner').getByRole('button', { name: 'Theme wechseln' }).click()
    const dialog = page.getByRole('dialog', { name: 'Wähle ein Theme' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: /Rosé Pine/ }).click()
    await expect(dialog).toBeHidden()

    await expect(html).toHaveAttribute('data-theme', 'rose-pine')
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor))
      .toBe('rgb(250, 244, 237)')
    expect(await page.evaluate(() => localStorage.getItem('tipp10-theme'))).toBe('rose-pine')

    await page.reload()
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await expect(html).toHaveAttribute('data-theme', 'rose-pine')
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor))
      .toBe('rgb(250, 244, 237)')

    // T shortcut switches to the next theme and persists the choice as well.
    await page.keyboard.press('t')
    await expect(html).not.toHaveAttribute('data-theme', 'rose-pine')
    const next = await page.evaluate(() => localStorage.getItem('tipp10-theme'))
    expect(next).toBeTruthy()
    await expect(html).toHaveAttribute('data-theme', next ?? '')
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await expect(html).toHaveAttribute('data-theme', next ?? '')
  })
})
