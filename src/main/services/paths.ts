import { mkdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { LauncherPaths } from '../../shared/ipc'

function applicationDataDir(): string {
  if (process.platform === 'win32') {
    return process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming')
  }

  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Application Support')
  }

  return process.env.XDG_DATA_HOME ?? join(homedir(), '.local', 'share')
}

export function resolveLauncherPaths(rootOverride?: string): LauncherPaths {
  const applicationData = applicationDataDir()
  const launcherRoot = rootOverride ?? join(applicationData, 'Amine')

  return {
    applicationData,
    launcherRoot,
    sharedDir: join(launcherRoot, 'shared'),
    versionsDir: join(launcherRoot, 'shared', 'versions'),
    instancesDir: join(launcherRoot, 'instances'),
    logsDir: join(launcherRoot, 'logs'),
  }
}

export async function ensureLauncherDirectories(paths: LauncherPaths): Promise<void> {
  await Promise.all([
    mkdir(paths.sharedDir, { recursive: true }),
    mkdir(paths.versionsDir, { recursive: true }),
    mkdir(paths.instancesDir, { recursive: true }),
    mkdir(paths.logsDir, { recursive: true }),
  ])
}
