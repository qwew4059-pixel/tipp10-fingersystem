import type { Page } from '@playwright/test'
import { expect, test } from './support'

const LETTERS = ['e', 'n', 't', 'i', 'r', 'l']
const RAW_TIMES = [500, 480, 460, 440, 420, 400, 380, 360]
const BASE_TIME = Date.UTC(2026, 0, 10, 12, 0)

type SeedResult = {
  timeStamp: number
  length: number
  time: number
  errors: number
  histogram: { codePoint: number; hitCount: number; missCount: number; timeToType: number }[]
}

function seedResults(times: number[]): SeedResult[] {
  return times.map((time, index) => ({
    timeStamp: BASE_TIME + index * 60_000,
    length: 100,
    time: 20_000,
    errors: 0,
    histogram: LETTERS.map((letter) => ({
      codePoint: letter.codePointAt(0)!,
      hitCount: 12,
      missCount: 0,
      // E is the weakest active letter; the others are already faster than target.
      timeToType: letter === 'e' ? time : Math.max(200, time - 160),
    })),
  }))
}

async function seedProfile(page: Page, times: number[]): Promise<void> {
  const results = seedResults(times)
  const profile = {
    version: 2,
    results,
    settings: { targetSpeed: 175 },
    lessons: results.length,
    bestWpm: 40,
  }
  await page.addInitScript((value) => {
    localStorage.setItem('tipp10-keybr-v2', JSON.stringify(value))
  }, profile)
}

function expectNoBrokenValues(text: string): void {
  expect(text).not.toMatch(/NaN|Infinity|undefined/)
  expect(text).not.toMatch(/[-−]\s*\d/)
}

test.describe('Lernrate und Prognose', () => {
  test('leere Daten: Fokus zeigt "noch nicht genug Daten", Statistik nennt die Prognose', async ({
    page,
  }) => {
    await page.goto('/trainer')
    const focusCard = page.locator('.learning-card--focus')
    await expect(focusCard).toBeVisible()
    const forecast = focusCard.locator('.learning-forecast')
    await expect(forecast).toBeVisible()
    await expect(forecast).toHaveAttribute('aria-label', 'Lernrate und Prognose (Schätzung)')
    await expect(forecast.locator('.learning-forecast-label')).toHaveText('Lernrate · Schätzung')
    await expect(forecast.locator('.learning-forecast-estimate')).toContainText(
      'noch nicht genug Daten',
    )
    await expect(forecast.locator('.learning-forecast-estimate')).toContainText('Schätzung')
    await expect(forecast.locator('.learning-forecast-rate')).toHaveCount(0)
    await expect(forecast.locator('.learning-forecast-basis')).toHaveCount(0)
    const emptyText = await forecast.innerText()
    expectNoBrokenValues(emptyText)
    expect(emptyText).not.toMatch(/\d/)

    await page.goto('/statistik')
    await expect(page.getByText('Noch keine Lektionen')).toBeVisible()
    await expect(
      page.getByText(
        'Lernrate und Prognose je Fokus-Buchstabe, sobald genug Daten da sind',
      ),
    ).toBeVisible()
  })

  test('gefüllte Daten: Lernrate und geschätzte Lektionen im Trainer und auf /statistik', async ({
    page,
  }) => {
    await seedProfile(page, RAW_TIMES)
    await page.goto('/trainer')

    const focusCard = page.locator('.learning-card--focus')
    await expect(focusCard.locator('.learning-focus-key')).toHaveText(/^e$/i)
    const forecast = focusCard.locator('.learning-forecast')
    await expect(forecast.locator('.learning-forecast-rate')).toHaveText(
      /^\+[0-9]+,[0-9] WPM je Lektion$/,
    )
    await expect(forecast.locator('.learning-forecast-estimate')).toHaveText(
      /^Voraussichtlich noch [0-9]+ Lektionen bis zum Zieltempo \(Schätzung\)\.$/,
    )
    await expect(forecast.locator('.learning-forecast-basis')).toContainText(
      'Datenbasis: 8 Lektionen',
    )
    await expect(forecast.locator('.learning-forecast-basis')).toContainText('R²')
    const focusText = await forecast.innerText()
    expectNoBrokenValues(focusText)
    expect(focusText).not.toContain('noch nicht genug Daten')

    await page.goto('/statistik')
    await expect(page.locator('.stats-weak-list')).toBeVisible()
    const firstRow = page.locator('.stats-weak-row').first()
    await expect(firstRow.locator('.stats-weak-key')).toHaveText('E')
    const rowForecast = firstRow.locator('.stats-weak-forecast')
    await expect(rowForecast).toContainText('WPM/Lektion')
    await expect(rowForecast).toContainText(/ca\. [0-9]+ Lektionen bis zum Zieltempo \(Schätzung\)/)
    const statsText = await rowForecast.innerText()
    expectNoBrokenValues(statsText)
    expect(await rowForecast.getAttribute('title')).toContain('Datenbasis: 8 Lektionen')

    // Filled forecast fits at 390 px on both pages without horizontal overflow.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/statistik')
    await expect(page.locator('.stats-weak-forecast').first()).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0)
    await page.goto('/trainer')
    await expect(page.locator('.learning-forecast')).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0)
  })

  test('Stagnation: keine Zahl in der Schätzung', async ({ page }) => {
    await seedProfile(page, new Array(8).fill(400))
    await page.goto('/trainer')
    const forecast = page.locator('.learning-card--focus .learning-forecast')
    await expect(forecast.locator('.learning-forecast-rate')).toHaveText('unverändert')
    const estimate = forecast.locator('.learning-forecast-estimate')
    await expect(estimate).toContainText('gleich geblieben')
    await expect(estimate).not.toContainText(/[0-9]/)
    await expect(estimate).not.toContainText('NaN')

    await page.goto('/statistik')
    const rowForecast = page.locator('.stats-weak-row').first().locator('.stats-weak-forecast')
    await expect(rowForecast).toHaveText('Lernrate unverändert · keine Schätzung in Lektionen')
  })
})
