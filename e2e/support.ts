import { test as base, expect, type Page } from '@playwright/test'

/**
 * Every test fails on console.error or an uncaught page error. The auto
 * fixture attaches before the test body navigates and checks after it ends.
 */
export const test = base.extend<{ consoleGuard: void }>({
  consoleGuard: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => {
        errors.push(`pageerror: ${error.message}`)
      })
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(`console.error: ${message.text()}`)
      })
      await use()
      expect(errors, 'console.error oder pageerror während des Tests').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export type RouteExpectation = { path: string; title: string; heading: string }

export const ROUTES: readonly RouteExpectation[] = [
  {
    path: '/',
    title: 'TIPP10 – Zehn Finger. Ein System. Dein Tempo.',
    heading: 'Zehn Finger. Ein System. Dein Tempo.',
  },
  { path: '/lernen', title: 'Lernpfad – TIPP10', heading: 'Dein Lernpfad in vier Stufen' },
  { path: '/trainer', title: 'Trainer – TIPP10', heading: 'Tippe. Der Algorithmus denkt mit.' },
  { path: '/methode', title: 'Methode – TIPP10', heading: 'Ein Algorithmus, der mitdenkt' },
  { path: '/themes', title: 'Themes – TIPP10', heading: 'Ein Theme, das alles verändert' },
  { path: '/statistik', title: 'Statistik – TIPP10', heading: 'Dein Fortschritt in Zahlen' },
  {
    path: '/ueber',
    title: 'Das TIPP10-Prinzip – TIPP10',
    heading: 'Wir tippen jedes Problem weg.',
  },
  { path: '/zahlen', title: 'Zahlen – TIPP10', heading: 'Zahlen, die für sich sprechen' },
  {
    path: '/prinzipien',
    title: 'Prinzipien – TIPP10',
    heading: 'Drei Dinge, die den Unterschied machen',
  },
]

/** Visible lesson text of the trainer, one DOM node per character. */
export async function lessonText(page: Page): Promise<string> {
  const chars = page.locator('.typing-text .ch')
  await expect(chars.first()).toBeVisible()
  return (await chars.allTextContents()).join('')
}

/**
 * Types text at 50 ms per character: the result check rejects samples faster
 * than 40 ms per key, so this is slow enough for a valid result and still
 * fast enough for short tests.
 */
export async function typeText(page: Page, text: string): Promise<void> {
  await page.keyboard.type(text, { delay: 50 })
}

/** Types the current lesson to its end and returns the typed text. */
export async function completeLesson(page: Page): Promise<string> {
  const text = await lessonText(page)
  await typeText(page, text)
  return text
}

/** Opens the collapsible settings panel of the trainer. */
export async function openSettings(page: Page): Promise<void> {
  const panel = page.locator('details.trainer-panel')
  if (!(await panel.evaluate((element) => (element as HTMLDetailsElement).open))) {
    await page.getByText('Einstellungen & Lernprofil', { exact: true }).click()
  }
  await expect(page.getByRole('combobox', { name: 'Tastaturlayout' })).toBeVisible()
}

/** Opens settings and the advanced keybr options inside it. */
export async function openAdvancedSettings(page: Page): Promise<void> {
  await openSettings(page)
  const advanced = page.locator('details.trainer-advanced')
  if (!(await advanced.evaluate((element) => (element as HTMLDetailsElement).open))) {
    await advanced.locator('summary').click()
  }
  await expect(
    page.getByRole('checkbox', { name: 'Cursor bei Fehler anhalten' }),
  ).toBeVisible()
}

export type StoredProfile = {
  version: number
  results: { timeStamp: number; length: number; time: number; errors: number }[]
  settings: Record<string, unknown>
  lessons: number
  bestWpm: number
}

/** Reads the learning profile from localStorage. */
export async function readProfile(page: Page): Promise<StoredProfile> {
  const raw = await page.evaluate(() => localStorage.getItem('tipp10-keybr-v2'))
  if (!raw) throw new Error('Kein Lernprofil in localStorage gefunden')
  return JSON.parse(raw) as StoredProfile
}
