import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AppInfo } from '@shared/ipc'
import type { AppSettingsPatch } from '@shared/schemas'
import { useSettingsStore } from '@renderer/store/settings'

interface SettingsPanelProps {
  appInfo: AppInfo | null
}

function InfoRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-slate-400">{label}</dt>
      <dd className={`text-right text-slate-300 ${mono ? 'break-all font-mono text-[11px]' : ''}`}>
        {value}
      </dd>
    </div>
  )
}

export function SettingsPanel({ appInfo }: SettingsPanelProps) {
  const { t } = useTranslation()
  const settings = useSettingsStore((state) => state.settings)
  const saving = useSettingsStore((state) => state.saving)
  const error = useSettingsStore((state) => state.error)
  const update = useSettingsStore((state) => state.update)

  const [draft, setDraft] = useState<{ min: string; max: string } | null>(null)
  const [saved, setSaved] = useState(false)

  const minValue = draft?.min ?? String(settings?.memory.min ?? 1024)
  const maxValue = draft?.max ?? String(settings?.memory.max ?? 4096)

  const markSaved = () => {
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  const commit = async (patch: AppSettingsPatch) => {
    setSaved(false)
    if (await update(patch)) {
      markSaved()
    }
  }

  const saveMemory = async () => {
    const min = Number.parseInt(minValue, 10)
    const max = Number.parseInt(maxValue, 10)

    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      return
    }

    if (await update({ memory: { min, max } })) {
      setDraft(null)
      markSaved()
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-surface-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
        <h2 className="text-base font-semibold">{t('settings.title')}</h2>
        <span className="text-xs text-slate-500">
          {saving ? t('common.saving') : saved ? t('common.saved') : null}
        </span>
      </div>

      <div className="grid gap-8 p-6 lg:grid-cols-2">
        <div className="space-y-5">
          <label className="flex items-center justify-between gap-4">
            <span className="text-sm text-slate-200">{t('settings.language')}</span>
            <select
              value={settings?.language ?? 'uk'}
              onChange={(event) =>
                void commit({ language: event.target.value === 'en' ? 'en' : 'uk' })
              }
              className="rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm text-slate-200 outline-none transition focus:border-accent/60"
            >
              <option value="uk">Українська</option>
              <option value="en">English</option>
            </select>
          </label>

          <div className="space-y-3">
            <div className="text-sm text-slate-200">{t('settings.memory')}</div>
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-xs text-slate-400">
                {t('settings.memoryMin')}
                <input
                  type="number"
                  min={512}
                  max={65536}
                  step={256}
                  value={minValue}
                  onChange={(event) => setDraft({ min: event.target.value, max: maxValue })}
                  className="w-32 rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm text-slate-200 outline-none transition focus:border-accent/60"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-slate-400">
                {t('settings.memoryMax')}
                <input
                  type="number"
                  min={1024}
                  max={65536}
                  step={256}
                  value={maxValue}
                  onChange={(event) => setDraft({ min: minValue, max: event.target.value })}
                  className="w-32 rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm text-slate-200 outline-none transition focus:border-accent/60"
                />
              </label>
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveMemory()}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-surface transition hover:bg-accent-strong disabled:opacity-50"
              >
                {t('settings.saveMemory')}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between gap-4 rounded-lg bg-white/5 px-4 py-3">
              <span className="text-sm text-slate-200">{t('settings.closeOnLaunch')}</span>
              <input
                type="checkbox"
                checked={settings?.closeLauncherOnGameStart ?? false}
                onChange={(event) =>
                  void commit({ closeLauncherOnGameStart: event.target.checked })
                }
                className="h-4 w-4 accent-[#47d16c]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-lg bg-white/5 px-4 py-3">
              <span className="text-sm text-slate-200">{t('settings.snapshots')}</span>
              <input
                type="checkbox"
                checked={settings?.showSnapshots ?? false}
                onChange={(event) => void commit({ showSnapshots: event.target.checked })}
                className="h-4 w-4 accent-[#47d16c]"
              />
            </label>
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <div className="space-y-4">
          <div className="text-sm font-medium text-slate-200">{t('settings.environment')}</div>
          <dl className="space-y-3 text-xs">
            <InfoRow
              label={t('settings.launcherRoot')}
              value={appInfo?.paths.launcherRoot ?? t('common.loading')}
              mono
            />
            <InfoRow
              label={t('settings.configDir')}
              value={appInfo?.userDataDir ?? t('common.loading')}
              mono
            />
            <InfoRow
              label={t('settings.sharedDir')}
              value={appInfo?.paths.sharedDir ?? t('common.loading')}
              mono
            />
            <InfoRow
              label={t('settings.javaPath')}
              value={settings?.javaPath ?? t('settings.javaAuto')}
              mono={Boolean(settings?.javaPath)}
            />
          </dl>
        </div>
      </div>
    </section>
  )
}
