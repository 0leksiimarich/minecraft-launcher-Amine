import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

export class JsonStore<T> {
  private chain: Promise<void> = Promise.resolve()

  constructor(
    private readonly filePath: string,
    private readonly parse: (input: unknown) => T,
    private readonly createDefaults: () => T,
  ) {}

  async read(): Promise<T> {
    try {
      const content = await readFile(this.filePath, 'utf8')
      return this.parse(JSON.parse(content))
    } catch (error) {
      if (isNodeError(error)) {
        if (error.code === 'ENOENT') return this.createDefaults()
        throw error
      }

      await this.backupCorrupted()
      return this.createDefaults()
    }
  }

  write(value: T): Promise<void> {
    return this.enqueue(() => this.writeUnsafe(value))
  }

  update(updater: (current: T) => T): Promise<T> {
    return this.enqueue(async () => {
      const current = await this.read()
      const next = updater(current)
      await this.writeUnsafe(next)
      return next
    })
  }

  private enqueue<R>(operation: () => Promise<R>): Promise<R> {
    const result = this.chain.then(operation, operation)
    this.chain = result.then(
      () => undefined,
      () => undefined,
    )
    return result
  }

  private async writeUnsafe(value: T): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true })
    const tempPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`
    await writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
    await rename(tempPath, this.filePath)
  }

  private async backupCorrupted(): Promise<void> {
    try {
      await rename(this.filePath, `${this.filePath}.corrupt-${Date.now()}`)
    } catch {
      // The file may already be gone or not readable; defaults are still safe to return.
    }
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error
}
