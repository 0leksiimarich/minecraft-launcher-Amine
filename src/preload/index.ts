import { contextBridge, ipcRenderer } from 'electron'
import type { AmineApi } from '../shared/ipc'
import { IpcChannels } from '../shared/ipc'

const api = {
  ping: () => ipcRenderer.invoke(IpcChannels.appPing),
  getAppInfo: () => ipcRenderer.invoke(IpcChannels.appInfo),
  getSettings: () => ipcRenderer.invoke(IpcChannels.settingsGet),
  updateSettings: (patch) => ipcRenderer.invoke(IpcChannels.settingsUpdate, patch),
} satisfies AmineApi

if (process.contextIsolated) {
  contextBridge.exposeInMainWorld('amine', api)
} else {
  // @ts-expect-error context isolation is disabled outside the supported security model
  window.amine = api
}
