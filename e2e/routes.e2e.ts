import { ROUTES, expect, test } from './support'

test.describe('Routen', () => {
  for (const route of ROUTES) {
    test(`${route.path} lädt direkt und nach Neuladen`, async ({ page }) => {
      const direct = await page.goto(route.path)
      expect(direct?.status()).toBe(200)
      await expect(page).toHaveTitle(route.title)
      const heading = page.getByRole('heading', { level: 1, name: route.heading, exact: true })
      await expect(heading).toBeVisible()
      await expect(page.locator('.route-loading')).toHaveCount(0)

      const reloaded = await page.reload()
      expect(reloaded?.status()).toBe(200)
      await expect(page).toHaveTitle(route.title)
      await expect(heading).toBeVisible()
      await expect(page.locator('.route-loading')).toHaveCount(0)
    })
  }
})

test.describe('390 px ohne horizontalen Überlauf', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  for (const route of ROUTES) {
    test(`${route.path} bleibt in der Breite`, async ({ page }) => {
      await page.goto(route.path)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      const widths = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        viewport: window.innerWidth,
      }))
      expect(
        widths.document,
        `Dokument (${widths.document}px) breiter als Viewport (${widths.viewport}px)`,
      ).toBeLessThanOrEqual(widths.viewport)
      expect(
        widths.body,
        `Body (${widths.body}px) breiter als Viewport (${widths.viewport}px)`,
      ).toBeLessThanOrEqual(widths.viewport)
    })
  }
})
