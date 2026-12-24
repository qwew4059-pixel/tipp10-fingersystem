import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import {
  expect,
  lessonText,
  openSettings,
  readProfile,
  test,
  typeText,
} from './support'

const LETTERS = ['e', 'n', 't', 'i', 'r', 'l']

type SeedResult = {
  timeStamp: number
  length: number
  time: number
  errors: number
  histogram: { codePoint: number; hitCount: number; missCount: number; timeToType: number }[]
}

function resultAt(timeStamp: number, time: number): SeedResult {
  return {
    timeStamp,
    length: 120,
    time,
    errors: 0,
    histogram: LETTERS.map((char) => ({
      codePoint: char.codePointAt(0)!,
      hitCount: 20,
      missCount: 0,
      timeToType: 4000,
    })),
  }
}

async function seedProfile(
  page: Page,
  settings: Record<string, unknown>,
  results: SeedResult[],
): Promise<void> {
  const profile = {
    version: 2,
    results,
    settings,
    lessons: results.length,
    bestWpm: 10,
  }
  await page.addInitScript((value) => {
    localStorage.setItem('tipp10-keybr-v2', JSON.stringify(value))
  }, profile)
}

async function setRange(page: Page, name: string, value: number): Promise<void> {
  const slider = page.getByRole('slider', { name })
  await slider.evaluate((element, next) => {
    const input = element as HTMLInputElement
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    setter?.call(input, String(next))
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
}

function dailySetting(page: Page) {
  return page.locator('.trainer-setting', { hasText: 'Tagesziel' })
}

test.describe('Tagesziel', () => {
  test('Standard 10 Minuten ist im Trainer und auf /statistik sichtbar', async ({ page }) => {
    await page.goto('/trainer')
    const trainerGoal = page.getByRole('group', { name: 'Tagesziel heute' })
    await expect(trainerGoal).toBeVisible()
    await expect(trainerGoal).toContainText('0 von 10 Min.')
    await expect(trainerGoal).not.toContainText('Ziel erreicht')

    // The indicator is not focusable, not a live region and does not steal focus while typing.
    expect(
      await trainerGoal.evaluate(
        (element) =>
          element.querySelectorAll('a,button,input,select,textarea,[tabindex]').length,
      ),
    ).toBe(0)
    expect(await trainerGoal.getAttribute('aria-live')).toBeNull()
    const text = await lessonText(page)
    await typeText(page, text[0])
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(1)
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
    await expect(trainerGoal).toContainText('0 von 10 Min.')

    // On the statistics page the same goal is shown in the empty state as well.
    await page.goto('/statistik')
    const statsGoal = page.locator('.stats-kpi--today')
    await expect(statsGoal).toBeVisible()
    await expect(statsGoal).toHaveAttribute('aria-label', 'Tagesziel heute')
    await expect(statsGoal).toContainText('0 von 10 Min.')
    await expect(statsGoal).toContainText('0 %')
    await expect(statsGoal).toContainText('Noch keine Übungszeit heute.')
    await expect(page.getByText('Noch keine Lektionen')).toBeVisible()
  })

  test('Tagesziel einstellen, abschalten und über Reload behalten', async ({ page }) => {
    await page.goto('/trainer')
    const trainerGoal = page.locator('.today-goal')
    await expect(trainerGoal).toContainText('0 von 10 Min.')

    await openSettings(page)
    const slider = page.getByRole('slider', { name: 'Tagesziel' })
    await expect(slider).toHaveValue('10')
    await expect(dailySetting(page).locator('output')).toHaveText('10 Min.')

    await setRange(page, 'Tagesziel', 25)
    await expect(trainerGoal).toContainText('0 von 25 Min.')
    await expect(dailySetting(page).locator('output')).toHaveText('25 Min.')
    expect((await readProfile(page)).settings.dailyGoal).toBe(25)

    await page.reload()
    await expect(page.locator('.today-goal')).toContainText('0 von 25 Min.')
    await openSettings(page)
    await expect(page.getByRole('slider', { name: 'Tagesziel' })).toHaveValue('25')

    // 0 minutes turns the goal off in the trainer, statistics and storage.
    await setRange(page, 'Tagesziel', 0)
    await expect(page.locator('.today-goal')).toHaveCount(0)
    await expect(dailySetting(page).locator('output')).toHaveText('Aus')
    expect((await readProfile(page)).settings.dailyGoal).toBe(0)

    await page.reload()
    await expect(page.locator('.today-goal')).toHaveCount(0)
    await page.goto('/statistik')
    await expect(page.locator('.stats-kpi--today')).toHaveCount(0)
    await expect(page.locator('[aria-label="Tagesziel heute"]')).toHaveCount(0)
    await expect(page.getByText('Noch keine Lektionen')).toBeVisible()
  })

  test('heutige Zeit zählt, gestern nicht, Ziel übertroffen', async ({ page }) => {
    const todayNoon = new Date()
    todayNoon.setHours(12, 0, 0, 0)
    const yesterdayNoon = new Date(todayNoon)
    yesterdayNoon.setDate(yesterdayNoon.getDate() - 1)
    await seedProfile(page, { dailyGoal: 10 }, [
      resultAt(todayNoon.getTime(), 12 * 60_000),
      resultAt(yesterdayNoon.getTime(), 30 * 60_000),
    ])

    await page.goto('/trainer')
    const trainerGoal = page.locator('.today-goal')
    await expect(trainerGoal).toContainText('12 von 10 Min.')
    await expect(trainerGoal).toContainText('Ziel erreicht')
    expect(await trainerGoal.locator('.today-goal-bar > span').evaluate((el) => (el as HTMLElement).style.width)).toBe('100%')

    await page.goto('/statistik')
    const statsGoal = page.locator('.stats-kpi--today')
    await expect(statsGoal).toContainText('12 von 10 Min.')
    await expect(statsGoal).toContainText('Ziel erreicht')
    await expect(statsGoal).toContainText('1 Lektion heute')
    await expect(page.locator('.stats-kpi-grid')).toBeVisible()
    expect(await page.locator('.stats-kpi-grid .stats-kpi').count()).toBeGreaterThan(2)

    // The filled card fits at 390 px without horizontal overflow on both pages.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/statistik')
    await expect(page.locator('.stats-kpi--today')).toContainText('12 von 10 Min.')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0)

    await page.goto('/trainer')
    await expect(page.locator('.today-goal')).toContainText('12 von 10 Min.')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0)
  })

  test('Export enthält Tagesziel, alte Exportdatei ohne Feld nutzt den Standard', async ({ page }) => {
    await page.goto('/trainer')
    await openSettings(page)
    await setRange(page, 'Tagesziel', 25)
    await expect(page.locator('.today-goal')).toContainText('0 von 25 Min.')

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Lerndaten exportieren' }).click()
    const download = await downloadPromise
    const downloadPath = await download.path()
    if (!downloadPath) throw new Error('Exportdatei hat keinen lokalen Pfad')
    const exported = JSON.parse(await readFile(downloadPath, 'utf8')) as {
      settings: Record<string, unknown>
      exportedAt: string
      [key: string]: unknown
    }
    expect(exported.settings.dailyGoal).toBe(25)

    // Old version 2 export: same file without the new dailyGoal field.
    const oldExport = {
      ...exported,
      exportedAt: new Date().toISOString(),
      settings: { ...exported.settings },
    }
    delete oldExport.settings.dailyGoal
    await page.getByLabel('Lerndatei auswählen').setInputFiles({
      name: 'alter-export.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(oldExport)),
    })
    await expect(page.locator('.trainer-import-summary')).toContainText('alter-export.json')
    await page.getByRole('radio', { name: /Ersetzen:/ }).check()
    await page.getByRole('button', { name: 'Import bestätigen' }).click()
    await expect(page.locator('.trainer-data-message')).toContainText('importiert')

    await expect(page.locator('.today-goal')).toContainText('0 von 10 Min.')
    await expect(page.getByRole('slider', { name: 'Tagesziel' })).toHaveValue('10')
    await expect(dailySetting(page).locator('output')).toHaveText('10 Min.')
    expect((await readProfile(page)).settings.dailyGoal).toBe(10)
  })
})
