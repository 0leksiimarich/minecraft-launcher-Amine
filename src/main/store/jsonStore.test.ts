import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AppSettings } from '../../shared/schemas'
import { appSettingsSchema } from '../../shared/schemas'
import { JsonStore } from './jsonStore'

let directory: string

function createStore(): JsonStore<AppSettings> {
  return new JsonStore(
    join(directory, 'settings.json'),
    (input) => appSettingsSchema.parse(input),
    () => appSettingsSchema.parse({}),
  )
}

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'amine-store-'))
})

afterEach(async () => {
  await rm(directory, { recursive: true, force: true })
})

describe('JsonStore', () => {
  it('returns defaults when the file does not exist', async () => {
    await expect(createStore().read()).resolves.toEqual(appSettingsSchema.parse({}))
  })

  it('persists updates and reads them back', async () => {
    const store = createStore()

    await store.update((current) => ({
      ...current,
      language: 'en',
      memory: { min: 2048, max: 8192 },
    }))

    const raw = JSON.parse(await readFile(join(directory, 'settings.json'), 'utf8')) as AppSettings

    expect(raw.language).toBe('en')
    expect(raw.memory).toEqual({ min: 2048, max: 8192 })
  })

  it('serializes concurrent updates', async () => {
    const store = createStore()

    await Promise.all([
      store.update((current) => ({ ...current, language: 'en' })),
      store.update((current) => ({ ...current, showSnapshots: true })),
    ])

    await expect(store.read()).resolves.toMatchObject({
      language: 'en',
      showSnapshots: true,
    })
  })

  it('backs up a corrupted file and falls back to defaults', async () => {
    await writeFile(join(directory, 'settings.json'), '{ not valid json', 'utf8')

    await expect(createStore().read()).resolves.toEqual(appSettingsSchema.parse({}))

    const entries = await readdir(directory)
    expect(entries.some((entry) => entry.startsWith('settings.json.corrupt-'))).toBe(true)
  })
})
