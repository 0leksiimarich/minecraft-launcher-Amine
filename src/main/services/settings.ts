import { join } from 'node:path'
import { app } from 'electron'
import {
  appSettingsPatchSchema,
  appSettingsSchema,
  type AppSettings,
  type AppSettingsPatch,
} from '../../shared/schemas'
import { JsonStore } from '../store/jsonStore'

export class SettingsService {
  private readonly store: JsonStore<AppSettings>

  constructor(settingsPath = join(app.getPath('userData'), 'settings.json')) {
    this.store = new JsonStore(
      settingsPath,
      (input) => appSettingsSchema.parse(input),
      () => appSettingsSchema.parse({}),
    )
  }

  get(): Promise<AppSettings> {
    return this.store.read()
  }

  update(patch: unknown): Promise<AppSettings> {
    const validPatch: AppSettingsPatch = appSettingsPatchSchema.parse(patch)
    return this.store.update((current) => appSettingsSchema.parse({ ...current, ...validPatch }))
  }
}
