import { ipcMain } from 'electron'
import { IpcChannels, type AppInfo } from '../../shared/ipc'
import type { SettingsService } from '../services/settings'

export interface IpcDependencies {
  settings: SettingsService
  appInfo: AppInfo
}

export function registerIpcHandlers({ settings, appInfo }: IpcDependencies): void {
  ipcMain.handle(IpcChannels.appPing, () => 'pong')
  ipcMain.handle(IpcChannels.appInfo, () => appInfo)
  ipcMain.handle(IpcChannels.settingsGet, () => settings.get())
  ipcMain.handle(IpcChannels.settingsUpdate, (_event, patch: unknown) => settings.update(patch))
}

export function unregisterIpcHandlers(): void {
  for (const channel of Object.values(IpcChannels)) {
    ipcMain.removeHandler(channel)
  }
}
