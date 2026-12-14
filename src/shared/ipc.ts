import type { AppSettings, AppSettingsPatch } from './schemas'

export const IpcChannels = {
  appPing: 'app:ping',
  appInfo: 'app:info',
  settingsGet: 'settings:get',
  settingsUpdate: 'settings:update',
} as const

export interface LauncherPaths {
  applicationData: string
  launcherRoot: string
  sharedDir: string
  versionsDir: string
  instancesDir: string
  logsDir: string
}

export interface AppInfo {
  name: string
  version: string
  platform: string
  arch: string
  electron: string
  chrome: string
  node: string
  userDataDir: string
  paths: LauncherPaths
}

export interface AmineApi {
  ping(): Promise<string>
  getAppInfo(): Promise<AppInfo>
  getSettings(): Promise<AppSettings>
  updateSettings(patch: AppSettingsPatch): Promise<AppSettings>
}
