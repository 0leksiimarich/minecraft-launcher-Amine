import type { AmineApi } from '../shared/ipc'

declare global {
  interface Window {
    amine: AmineApi
  }
}

export {}
