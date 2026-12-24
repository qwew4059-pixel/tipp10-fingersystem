import { readFile } from 'node:fs/promises'
import {
  completeLesson,
  expect,
  lessonText,
  openAdvancedSettings,
  openSettings,
  readProfile,
  test,
  typeText,
} from './support'

test.describe('Trainer', () => {
  test('Lektion abschließen, Folgelektion startet und Profil bleibt', async ({ page }) => {
    await page.goto('/trainer')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-01.txt')
    await expect(page.getByRole('button', { name: 'Adaptiv' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    const first = await lessonText(page)
    expect(first.length).toBeGreaterThanOrEqual(10)
    await typeText(page, first)

    const result = page.locator('.lesson-result')
    await expect(result.locator('.mono-kicker')).toHaveText(
      'Lektion 1 · geschafft · nächste Lektion läuft',
    )
    await expect(result).toContainText('Neu freigeschaltet: H')
    await expect(result).toContainText('0 Fehler')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-02.txt')

    const profile = await readProfile(page)
    expect(profile.results).toHaveLength(1)
    expect(profile.lessons).toBe(1)
    expect(profile.bestWpm).toBeGreaterThan(0)

    // The follow-up lesson is ready and accepts typing.
    const next = await lessonText(page)
    expect(next.length).toBeGreaterThanOrEqual(10)
    expect(next).not.toBe(first)
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(0)
    await typeText(page, next[0])
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(1)

    // The stored profile survives a reload: lesson 2 is the current lesson.
    await page.reload()
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-02.txt')
    await expect(page.locator('.lesson-result')).toHaveCount(0)
    await expect(page.locator('.typing-text .ch').first()).toBeVisible()
    expect((await readProfile(page)).results).toHaveLength(1)
  })

  test('Fehlerkorrektur mit Backspace', async ({ page }) => {
    await page.goto('/trainer')
    const text = await lessonText(page)
    const [first, second, third, fourth] = Array.from(text)
    await typeText(page, first)
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(1)
    await expect(page.locator('.typing-text .ch--current')).toHaveText(second)

    // Default (stop on error): the wrong key does not advance; Backspace clears the mistake.
    const wrong = second === 'x' ? 'q' : 'x'
    await page.keyboard.press(wrong)
    await expect(page.locator('.finger-hint--mistake')).toContainText(
      `Statt ${second} kam ${wrong} – nochmal.`,
    )
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(1)
    await page.keyboard.press('Backspace')
    await expect(page.locator('.finger-hint--mistake')).toHaveCount(0)
    await typeText(page, second)
    await expect(page.locator('.typing-text .ch--current')).toHaveText(third)

    // With stop-on-error off: the wrong key is visible garbage; Backspace removes it.
    await openAdvancedSettings(page)
    const stopOnError = page.getByRole('checkbox', { name: 'Cursor bei Fehler anhalten' })
    await stopOnError.uncheck()
    await expect(stopOnError).not.toBeChecked()

    const wrongGarbage = third === 'y' ? 'q' : 'y'
    await page.keyboard.press(wrongGarbage)
    await expect(
      page.locator('.typing-text .ch--wrong').filter({ hasText: wrongGarbage }),
    ).toHaveCount(1)
    await expect(page.locator('.finger-hint--mistake')).toContainText(
      `Statt ${third} kam ${wrongGarbage} – nochmal.`,
    )
    await page.keyboard.press('Backspace')
    await expect(
      page.locator('.typing-text .ch--wrong').filter({ hasText: wrongGarbage }),
    ).toHaveCount(0)
    await expect(page.locator('.finger-hint--mistake')).toHaveCount(0)
    await typeText(page, third)
    await expect(page.locator('.typing-text .ch--current')).toHaveText(fourth)
  })

  test('Esc startet neu, Ctrl+→ überspringt', async ({ page }) => {
    await page.goto('/trainer')
    const text = await lessonText(page)
    const chars = Array.from(text)
    await typeText(page, chars.slice(0, 3).join(''))
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(3)

    await page.keyboard.press('Escape')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-01.txt')
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(0)
    await expect(page.locator('.typing-text .ch--current')).toHaveText(chars[0])
    expect(await lessonText(page)).toBe(text)

    await typeText(page, chars.slice(0, 2).join(''))
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(2)
    await page.keyboard.press('Control+ArrowRight')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-02.txt')
    await expect(page.locator('.lesson-result')).toHaveCount(0)
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(0)
    const skipped = await lessonText(page)
    expect(skipped.length).toBeGreaterThanOrEqual(10)
    await expect(page.locator('.typing-text .ch--current')).toHaveText(Array.from(skipped)[0])
  })

  test('Eigener Text wird gefiltert, getippt und abgeschlossen', async ({ page }) => {
    await page.goto('/trainer')
    await page.getByRole('button', { name: 'Eigener Text', exact: true }).click()
    const textarea = page.getByLabel('Eigener Übungstext')
    await expect(textarea).toBeVisible()
    await textarea.fill('Hallo Welt. Ubung Strasse!')
    await expect(page.getByText('4 Wörter · 24 Zeichen', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: 'Eigene Lektion starten' }).click()
    await expect(page.getByRole('button', { name: 'Eigener Text', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('.typing-text')).toContainText('hallo welt ubung strasse')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-01.txt')
    await expect(textarea).not.toBeFocused()

    const text = await lessonText(page)
    expect(text.length).toBeGreaterThanOrEqual(100)
    expect(text).not.toMatch(/[^a-z ]/)
    await typeText(page, text)

    const result = page.locator('.lesson-result')
    await expect(result.locator('.mono-kicker')).toHaveText(
      'Lektion 1 · geschafft · nächste Lektion läuft',
    )
    await expect(result).toContainText('Eigener Text abgeschlossen.')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-02.txt')
    const profile = await readProfile(page)
    expect(profile.results).toHaveLength(1)
    expect(profile.settings.lessonMode).toBe('custom')
    expect(profile.settings.customText).toBe('Hallo Welt. Ubung Strasse!')

    // Next custom lesson is ready; returning to adaptive mode keeps the result workflow.
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(0)
    await page.getByRole('button', { name: 'Zurück zum adaptiven Modus' }).click()
    await expect(page.getByRole('button', { name: 'Adaptiv' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(textarea).toBeHidden()
    await expect(page.locator('.lesson-result')).toHaveCount(0)
    expect((await readProfile(page)).settings.lessonMode).toBe('adaptive')
  })

  test('Layoutwechsel auf US QWERTY und zurück', async ({ page }) => {
    const keyboard = page.locator('.keyboard-scroll')
    await page.goto('/trainer')
    await expect(keyboard).toHaveAttribute('data-layout', 'de-qwertz')
    const deKeys = await page.locator('.keyboard-scroll .key-main').allTextContents()
    expect(deKeys).toEqual(expect.arrayContaining(['ü', 'ö', 'ä', 'ß']))

    await openSettings(page)
    const select = page.getByRole('combobox', { name: 'Tastaturlayout' })
    await expect(select).toHaveValue('de-qwertz')
    await select.selectOption('us-qwerty')
    await expect(keyboard).toHaveAttribute('data-layout', 'us-qwerty')
    const usKeys = await page.locator('.keyboard-scroll .key-main').allTextContents()
    for (const umlaut of ['ä', 'ö', 'ü', 'ß']) expect(usKeys).not.toContain(umlaut)
    expect((await readProfile(page)).settings.keyboardLayout).toBe('us-qwerty')

    // The layout persists across a reload.
    await page.reload()
    await expect(keyboard).toHaveAttribute('data-layout', 'us-qwerty')
    await openSettings(page)
    await expect(page.getByRole('combobox', { name: 'Tastaturlayout' })).toHaveValue('us-qwerty')
    await page.getByRole('combobox', { name: 'Tastaturlayout' }).selectOption('de-qwertz')
    await expect(keyboard).toHaveAttribute('data-layout', 'de-qwertz')
    expect(await page.locator('.keyboard-scroll .key-main').allTextContents()).toContain('ü')
    expect((await readProfile(page)).settings.keyboardLayout).toBe('de-qwertz')
  })

  test('Export und Import der Lerndaten', async ({ page }) => {
    await page.goto('/trainer')
    await completeLesson(page)
    await expect(page.locator('.lesson-result .mono-kicker')).toContainText('geschafft')

    await openSettings(page)
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Lerndaten exportieren' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/^tipp10-lernprofil-\d{4}-\d{2}-\d{2}\.json$/)
    const downloadPath = await download.path()
    if (!downloadPath) throw new Error('Exportdatei hat keinen lokalen Pfad')
    const exported = JSON.parse(await readFile(downloadPath, 'utf8')) as {
      format: string
      version: number
      exportedAt: string
      results: { timeStamp: number; length: number; time: number; errors: number }[]
      settings: Record<string, unknown>
      lessons: number
      bestWpm: number
    }
    expect(exported.format).toBe('tipp10-progress')
    expect(exported.version).toBe(2)
    expect(exported.results).toHaveLength(1)
    expect(exported.lessons).toBe(1)
    expect(exported.bestWpm).toBeGreaterThan(0)
    expect(exported.settings).toBeTruthy()
    await expect(page.getByText('Lerndaten als JSON-Datei exportiert.')).toBeVisible()

    // Import a second, distinct result derived from the real export.
    const importedBest = exported.bestWpm + 7
    const extraResult = {
      ...exported.results[0],
      timeStamp: exported.results[0].timeStamp + 60_000,
      time: exported.results[0].time + 100,
    }
    const importDoc = {
      ...exported,
      exportedAt: new Date().toISOString(),
      results: [exported.results[0], extraResult],
      lessons: 2,
      bestWpm: importedBest,
    }
    await page.getByLabel('Lerndatei auswählen').setInputFiles({
      name: 'import.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(importDoc)),
    })
    await expect(page.locator('.trainer-import-summary')).toHaveText(
      `import.json · 2 Ergebnisse · 2 Lektionen · Bestwert ${importedBest} WPM`,
    )
    await page.getByRole('button', { name: 'Import bestätigen' }).click()
    await expect(
      page.getByText(
        `Lerndaten importiert (zusammengeführt): 2 Lektionen, 2 Ergebnisse, Bestwert ${importedBest} WPM.`,
      ),
    ).toBeVisible()
    const profile = await readProfile(page)
    expect(profile.results).toHaveLength(2)
    expect(profile.lessons).toBe(2)
    expect(profile.bestWpm).toBe(importedBest)
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-03.txt')
    await expect(page.locator('.lesson-result')).toHaveCount(0)
  })
})
