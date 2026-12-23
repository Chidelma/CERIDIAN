import FakeBreedService from './FakeBreedService'
import RunningApp from './RunningApp'

export default class ImportRunner {
  private constructor(
    readonly service: FakeBreedService,
    readonly app: RunningApp,
  ) {}

  static async start(port: number): Promise<ImportRunner> {
    const service = new FakeBreedService()
    return new ImportRunner(service, await RunningApp.start(port, service.address))
  }

  async run(): Promise<{ good: boolean }> {
    return { good: (await this.post()).status === 201 }
  }

  async post(): Promise<{ status: number; body: any }> {
    const answer = await fetch(`${this.app.address}/breed-imports`, { method: 'POST' })
    return { status: answer.status, body: await answer.json() }
  }

  async counts(): Promise<[string, number][]> {
    const answer = await fetch(`${this.app.address}/breed-counts`)
    const { breeds } = await answer.json() as { breeds: { breed: string; count: number }[] }
    return breeds.map(({ breed, count }) => [breed, count])
  }

  async stop(): Promise<void> {
    await this.app.stop()
    await this.service.stop()
  }
}
