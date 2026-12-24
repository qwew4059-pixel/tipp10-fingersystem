import { expect, lessonText, readProfile, test, typeText } from './support'

const CONTENT_NOTE =
  'Ergebnisse fließen in deine Buchstabenstatistik ein; der adaptive Fokus und das Freischalten pausieren in diesem Modus.'

test.describe('Wortliste und Code', () => {
  test('Wortliste: lazy geladen, Listen wechseln, Lektion abschließen, Persistenz', async ({
    page,
  }) => {
    const scripts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url())
    })

    await page.goto('/trainer')
    await expect(page.locator('.typing-text .ch').first()).toBeVisible()
    expect(scripts.some((url) => /\/assets\/wordlists-/.test(url))).toBe(false)
    expect(scripts.some((url) => /\/assets\/codeSnippets-/.test(url))).toBe(false)

    await page.getByRole('button', { name: 'Wortliste', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Wortliste', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const listSelect = page.getByRole('combobox', { name: 'Wortliste' })
    await expect(listSelect).toBeVisible()
    await expect(listSelect).toHaveValue('alltag-woerter')
    await expect(page.locator('.typing-text--loading')).toHaveCount(0)
    await expect(page.locator('.trainer-unit-title')).toHaveText('Wortliste')
    await expect(page.getByText('317 Wörter · eigene Inhalte · AGPL-3.0')).toBeVisible()
    await expect(
      page.locator('.trainer-modes').getByText(CONTENT_NOTE, { exact: true }),
    ).toBeVisible()
    await expect
      .poll(() => scripts.some((url) => /\/assets\/wordlists-/.test(url)))
      .toBe(true)
    expect(scripts.some((url) => /\/assets\/codeSnippets-/.test(url))).toBe(false)

    const text = await lessonText(page)
    expect(text).toBe(
      'der die das den dem des ein eine einen einem einer und oder aber denn weil dass wenn als wie wo wer was warum doch auch noch nur',
    )
    expect(text).toMatch(/^[a-z ]+$/)
    expect(text).not.toMatch(/[,.?!:;]/)
    await typeText(page, text)

    const result = page.locator('.lesson-result')
    await expect(result.locator('.mono-kicker')).toHaveText(
      'Lektion 1 · geschafft · nächste Lektion läuft',
    )
    await expect(result).toContainText('Wortlisten-Lektion abgeschlossen.')
    await expect(result).not.toContainText('Neu freigeschaltet')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-02.txt')
    await expect(page.locator('.typing-text .ch--correct')).toHaveCount(0)

    let profile = await readProfile(page)
    expect(profile.lessons).toBe(1)
    expect(profile.results).toHaveLength(1)
    expect(profile.settings.lessonMode).toBe('wordlist')
    expect(profile.settings.wordListId).toBe('alltag-woerter')

    // The punctuation/capitalisation list keeps sentences intact; after a
    // reload mode and list persist and the lazy content is loaded again.
    await listSelect.selectOption('satzzeichen-grossschreibung')
    await expect(page.getByText('30 Sätze · eigene Inhalte · AGPL-3.0')).toBeVisible()
    await expect
      .poll(() => lessonText(page))
      .toContain('Der frühe Vogel fängt den Wurm, doch die Katze schläft noch.')
    const sentences = await lessonText(page)
    expect(sentences).toMatch(/[,.?!:;]/)
    expect(sentences).toMatch(/[A-ZÄÖÜ]/)
    expect(sentences).toContain('Wo steht der Schlüssel?')
    profile = await readProfile(page)
    expect(profile.settings.wordListId).toBe('satzzeichen-grossschreibung')

    await page.reload()
    await expect(page.getByRole('button', { name: 'Wortliste', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByRole('combobox', { name: 'Wortliste' })).toHaveValue(
      'satzzeichen-grossschreibung',
    )
    await expect(page.locator('.typing-text .ch').first()).toBeVisible()
    const reloaded = await lessonText(page)
    expect(reloaded).toContain('Der frühe Vogel')
    expect(reloaded).toMatch(/[,.?!:;]/)
  })

  test('Code: lazy geladen, AltGr-Hinweis bei {}, Lektion abschließen, Sprache wechseln', async ({
    page,
  }) => {
    const scripts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url())
    })

    await page.goto('/trainer')
    await expect(page.locator('.typing-text .ch').first()).toBeVisible()
    expect(scripts.some((url) => /\/assets\/codeSnippets-/.test(url))).toBe(false)
    expect(scripts.some((url) => /\/assets\/wordlists-/.test(url))).toBe(false)

    await page.getByRole('button', { name: 'Code', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Code', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const languageSelect = page.getByRole('combobox', { name: 'Codesprache' })
    await expect(languageSelect).toHaveValue('javascript')
    await expect(page.locator('.typing-text--loading')).toHaveCount(0)
    await expect(page.locator('.trainer-unit-title')).toHaveText('Code')
    await expect(page.getByText('4 Snippets · eigene Inhalte · AGPL-3.0')).toBeVisible()
    await expect(
      page.locator('.trainer-modes').getByText(CONTENT_NOTE, { exact: true }),
    ).toBeVisible()
    await expect
      .poll(() => scripts.some((url) => /\/assets\/codeSnippets-/.test(url)))
      .toBe(true)
    expect(scripts.some((url) => /\/assets\/wordlists-/.test(url))).toBe(false)

    const snippet =
      'function summe(liste) { return liste.reduce((a, b) => a + b, 0); }'
    expect(await lessonText(page)).toBe(snippet)

    // Type up to the opening brace: on German QWERTZ it needs AltGr and the
    // right index finger; the footer and keyboard must say so.
    const braceIndex = snippet.indexOf('{')
    await typeText(page, snippet.slice(0, braceIndex))
    const hint = page.locator('.finger-hint')
    await expect(hint).toContainText('{')
    await expect(hint).toContainText('rechter Zeigefinger')
    await expect(hint).toContainText('AltGr halten')
    await expect(page.locator('.finger-dot[data-finger="4"]')).toHaveCount(1)
    await expect(page.locator('.keyboard-scroll [data-key-id="de-num-7"]')).toHaveClass(
      /key--expected/,
    )
    expect(await lessonText(page)).toBe(snippet)

    await typeText(page, snippet.slice(braceIndex))
    const result = page.locator('.lesson-result')
    await expect(result.locator('.mono-kicker')).toHaveText(
      'Lektion 1 · geschafft · nächste Lektion läuft',
    )
    await expect(result).toContainText('Code-Lektion abgeschlossen.')
    await expect(result).not.toContainText('Neu freigeschaltet')
    await expect(page.locator('.trainer-path-file')).toHaveText('lektion-02.txt')
    expect(await lessonText(page)).toBe(
      'const person = { name: "Ada", alter: 36, werte: [1, 2, 3] };',
    )

    let profile = await readProfile(page)
    expect(profile.lessons).toBe(1)
    expect(profile.results).toHaveLength(1)
    expect(profile.settings.lessonMode).toBe('code')
    expect(profile.settings.codeLanguage).toBe('javascript')

    await languageSelect.selectOption('python')
    await expect
      .poll(() => lessonText(page))
      .toBe('zahlen = [x * 2 for x in range(10)]; print(zahlen)')
    profile = await readProfile(page)
    expect(profile.settings.codeLanguage).toBe('python')

    await page.reload()
    await expect(page.getByRole('button', { name: 'Code', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByRole('combobox', { name: 'Codesprache' })).toHaveValue('python')
    await expect(page.locator('.typing-text .ch').first()).toBeVisible()
    expect(await lessonText(page)).toBe('zahlen = [x * 2 for x in range(10)]; print(zahlen)')
  })
})
