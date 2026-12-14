import { useTranslation } from 'react-i18next'
import type { AppInfo } from '@shared/ipc'
import { SettingsPanel } from '@renderer/components/SettingsPanel'
import type { CoreStatus } from '@renderer/components/Sidebar'

interface HomePageProps {
  appInfo: AppInfo | null
  coreStatus: CoreStatus
}

export function HomePage({ appInfo, coreStatus }: HomePageProps) {
  const { t } = useTranslation()

  const statusLabel =
    coreStatus === 'ok'
      ? t('home.ok')
      : coreStatus === 'error'
        ? t('home.error')
        : t('home.loading')
  const statusColor =
    coreStatus === 'ok' ? 'bg-accent' : coreStatus === 'error' ? 'bg-red-400' : 'bg-amber-400'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t('home.heading')}</h1>
        <p className="mt-1 text-sm text-slate-400">{t('home.headingSubtitle')}</p>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-surface-raised p-8">
          <div className="pointer-events-none absolute -right-24 -top-28 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex h-full flex-col">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-semibold uppercase tracking-[0.2em] text-accent">
                {t('home.phase')}
              </span>
              <span className="flex items-center gap-2 text-slate-400">
                <span className={`h-2 w-2 rounded-full ${statusColor}`} />
                {t('home.core')}: {statusLabel}
              </span>
            </div>

            <h2 className="mt-6 max-w-xl text-3xl font-semibold leading-tight">
              {t('home.title')}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
              {t('home.subtitle')}
            </p>

            <div className="mt-auto pt-8">
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-accent/40 px-6 py-3 text-sm font-semibold text-surface/80"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-4 w-4">
                  <path d="M8 5v14l11-7z" />
                </svg>
                {t('home.play')}
              </button>
              <p className="mt-2 text-xs text-slate-500">{t('home.playHint')}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-white/10 bg-surface-raised p-6">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            {t('home.account')}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                className="h-5 w-5"
                aria-hidden
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-medium text-slate-200">{t('home.accountEmpty')}</div>
              <div className="mt-1 text-xs leading-relaxed text-slate-500">
                {t('home.accountHint')}
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-2 pt-6 text-xs text-slate-500">
            <div className="flex items-center justify-between gap-4">
              <span>{t('common.platform')}</span>
              <span className="text-slate-300">
                {appInfo ? `${appInfo.platform} · ${appInfo.arch}` : t('common.loading')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>{t('common.version')}</span>
              <span className="text-slate-300">{appInfo?.version ?? t('common.loading')}</span>
            </div>
          </div>
        </div>
      </section>

      <SettingsPanel appInfo={appInfo} />
    </div>
  )
}
