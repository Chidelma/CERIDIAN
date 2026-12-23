import { cp, mkdir, rm } from 'node:fs/promises'
import { delimiter, join } from 'node:path'
import type { Subprocess } from 'bun'
import BreedDatabase from '../../scripts/BreedDatabase'
import YckrCommand from '../../scripts/YckrCommand'

export default class RunningApp {
  private static readonly ROOT = join(import.meta.dir, '../..')

  private static readonly SECONDS = 2

  private readonly processes: Subprocess[] = []

  private constructor(
    readonly address: string,
    readonly database: string,
    private readonly folder: string,
  ) {}

  static async start(port: number, source: string): Promise<RunningApp> {
    const folder = await RunningApp.copy(port, source)
    const app = new RunningApp(`http://127.0.0.1:${port}`, join(folder, 'data/breeds.db'), folder)
    try {
      await app.run(['--k', 'serve', '.'], 'waiting for a frontend')
      await app.run(['--kw', 'serve', '.', '--no-watch', '--port', String(port)], 'linked to')
      return app
    } catch (error) {
      await app.stop()
      throw error
    }
  }

  async stop(): Promise<void> {
    this.processes.forEach((process) => process.kill())
    await Promise.all(this.processes.map((process) => process.exited))
  }

  private async run(options: string[], ready: string): Promise<void> {
    const env = { ...RunningApp.environment(), BREEDS_DATABASE: await BreedDatabase.prepare(this.database) }
    const process = Bun.spawn(YckrCommand.of(options), { cwd: this.folder, env, stdin: 'ignore', stdout: 'ignore', stderr: 'pipe' })
    this.processes.push(process)
    await RunningApp.waitFor(process, ready)
  }

  private static async copy(port: number, source: string): Promise<string> {
    const folder = join(RunningApp.ROOT, 'dist', `test-app-${port}`)
    await rm(folder, { recursive: true, force: true })
    await mkdir(folder, { recursive: true })
    for (const name of ['client', 'server', 'package.json']) {
      await cp(join(RunningApp.ROOT, name), join(folder, name), { recursive: true })
    }
    const file = Bun.file(join(folder, 'server/application.json'))
    const settings = await file.json()
    settings.outgoing.hosts = ['127.0.0.1']
    settings.breeds = { source, seconds: RunningApp.SECONDS }
    await Bun.write(file, JSON.stringify(settings))
    return folder
  }

  private static environment(): Record<string, string | undefined> {
    const tools = join(RunningApp.ROOT, 'node_modules/.bin')
    return { ...process.env, PATH: [tools, process.env.PATH].join(delimiter) }
  }

  private static async waitFor(process: Subprocess<'ignore', 'ignore', 'pipe'>, text: string): Promise<void> {
    const reader = process.stderr.getReader()
    const decoder = new TextDecoder()
    let output = ''
    while (!output.includes(text)) {
      const part = await reader.read()
      if (part.done) throw new Error(`The server stopped: ${output}`)
      output += decoder.decode(part.value)
    }
    reader.releaseLock()
  }
}
