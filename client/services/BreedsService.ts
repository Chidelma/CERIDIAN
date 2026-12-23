import type { BreedCount } from '/models/BreedCount.ts'
import type { BreedCountList } from '/models/BreedCountList.ts'
import type { ImportReport } from '/models/ImportReport.ts'
import type { Problem } from '/models/Problem.ts'
import type { TaskScheduler } from '/models/TaskScheduler.ts'

@Service
export default class BreedsService {
  @Needs
  readonly breedsClient!: BreedsClient

  @Needs
  readonly taskScheduler!: TaskScheduler

  rows: BreedCount[] = []
  busy = false
  problem = ''
  notice = ''

  @OnStart
  async open(): Promise<void> {
    await this.report(async () => this.load())
  }

  async start(): Promise<void> {
    await this.report(async () => {
      const { imported } = await this.breedsClient.start() as ImportReport
      await this.load()
      this.notice = `The import is finished. It read ${imported} breeds.`
    })
  }

  private async load(): Promise<void> {
    const { breeds } = await this.breedsClient.list() as BreedCountList
    this.rows = breeds
  }

  private async report(action: () => Promise<void>): Promise<void> {
    this.busy = true
    this.problem = ''
    this.notice = ''
    await this.taskScheduler.render()
    try {
      await action()
    } catch (error) {
      const { message } = { message: (error as Error).message, ...Behaviors.errorBody<Problem>(error) }
      this.problem = message
    }
    this.busy = false
  }
}
