import { describe, expect, it } from 'vitest'
import { appSettingsPatchSchema, appSettingsSchema } from './schemas'

describe('appSettingsSchema', () => {
  it('applies defaults for an empty object', () => {
    expect(appSettingsSchema.parse({})).toEqual({
      language: 'uk',
      memory: { min: 1024, max: 4096 },
      javaPath: null,
      closeLauncherOnGameStart: false,
      showSnapshots: false,
    })
  })

  it('rejects inverted memory limits', () => {
    expect(() => appSettingsSchema.parse({ memory: { min: 4096, max: 1024 } })).toThrow()
  })

  it('accepts a supported language', () => {
    expect(appSettingsSchema.parse({ language: 'en' }).language).toBe('en')
  })
})

describe('appSettingsPatchSchema', () => {
  it('accepts a partial update', () => {
    expect(appSettingsPatchSchema.parse({ language: 'en' })).toEqual({ language: 'en' })
  })

  it('rejects unknown keys', () => {
    expect(() => appSettingsPatchSchema.parse({ unknown: true })).toThrow()
  })
})
