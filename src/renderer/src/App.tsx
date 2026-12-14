import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AppInfo } from '@shared/ipc'
import { Sidebar, type CoreStatus } from '@renderer/components/Sidebar'
import { HomePage } from '@renderer/pages/HomePage'
import { useSettingsStore } from '@renderer/store/settings'

export function App() {
  const { i18n } = useTranslation()
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null)
  const [coreStatus, setCoreStatus] = useState<CoreStatus>('loading')
  const settings = useSettingsStore((state) => state.settings)
  const loadSettings = useSettingsStore((state) => state.load)

  useEffect(() => {
    let cancelled = false

    const boot = async () => {
      try {
        const [info, pong] = await Promise.all([window.amine.getAppInfo(), window.amine.ping()])
        if (cancelled) {
          return
        }
        setAppInfo(info)
        setCoreStatus(pong === 'pong' ? 'ok' : 'error')
      } catch {
        if (!cancelled) {
          setCoreStatus('error')
        }
      }
    }

    void boot()
    void loadSettings()

    return () => {
      cancelled = true
    }
  }, [loadSettings])

  useEffect(() => {
    if (settings && settings.language !== i18n.language) {
      void i18n.changeLanguage(settings.language)
    }
  }, [settings, i18n])

  return (
    <div className="flex h-full bg-surface text-slate-100">
      <Sidebar appInfo={appInfo} coreStatus={coreStatus} />
      <main className="min-w-0 flex-1 overflow-y-auto px-8 py-8 lg:px-12">
        <HomePage appInfo={appInfo} coreStatus={coreStatus} />
      </main>
    </div>
  )
}
