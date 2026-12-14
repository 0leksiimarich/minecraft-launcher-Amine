import { useTranslation } from 'react-i18next'
import type { AppInfo } from '@shared/ipc'
import { NavIcon } from './NavIcon'

export type CoreStatus = 'loading' | 'ok' | 'error'

const NAV_ITEMS = [
  { key: 'home', enabled: true },
  { key: 'versions', enabled: false },
  { key: 'accounts', enabled: false },
  { key: 'skins', enabled: false },
  { key: 'settings', enabled: false },
  { key: 'logs', enabled: false },
] as const

interface SidebarProps {
  appInfo: AppInfo | null
  coreStatus: CoreStatus
}

export function Sidebar({ appInfo, coreStatus }: SidebarProps) {
  const { t } = useTranslation()

  const statusColor =
    coreStatus === 'ok' ? 'bg-accent' : coreStatus === 'error' ? 'bg-red-400' : 'bg-amber-400'
  const statusKey = coreStatus === 'ok' ? 'ok' : coreStatus === 'error' ? 'error' : 'loading'

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-white/10 bg-surface-raised/70 px-4 py-6">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-xl font-black text-surface shadow-lg shadow-accent/20">
          A
        </div>
        <div>
          <div className="text-lg font-semibold tracking-wide">{t('app.name')}</div>
          <div className="text-xs text-slate-400">{t('app.tagline')}</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1" aria-label={t('nav.label')}>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            disabled={!item.enabled}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
              item.enabled
                ? 'bg-white/5 font-medium text-white'
                : 'cursor-not-allowed text-slate-400 hover:bg-white/5 hover:text-slate-300'
            }`}
          >
            <NavIcon name={item.key} />
            <span>{t(`nav.${item.key}`)}</span>
            {!item.enabled && (
              <span className="ml-auto rounded bg-white/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-500">
                {t('nav.soon')}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-2 border-t border-white/10 pt-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${statusColor}`} />
          <span>
            {t('home.core')}: {t(`home.${statusKey}`)}
          </span>
        </div>
        {appInfo ? (
          <div>
            {t('common.version')} {appInfo.version} · Electron {appInfo.electron}
          </div>
        ) : (
          <div>{t('common.loading')}</div>
        )}
      </div>
    </aside>
  )
}
