import type { TaskScheduler } from '/models/TaskScheduler.ts'

@Test(BreedsTestSetup, {"partition":"tests"})
export default class BreedsServiceTest {
  private static readonly HOUND = { breed: 'hound', count: 7 }

  @Fake
  breedsClient!: BreedsClient

  @Fake
  taskScheduler!: TaskScheduler

  async testShowsTheSavedCounts(): Promise<void> {
    const breeds = this.breeds(async () => ({ imported: 1 }))
    await breeds.open()
    Assert.equals([BreedsServiceTest.HOUND], breeds.rows)
    Assert.equals('', breeds.notice)
    Assert.equals(false, breeds.busy)
  }

  async testShowsTheEndOfAnImport(): Promise<void> {
    const breeds = this.breeds(async () => ({ imported: 1 }))
    const running = breeds.start()
    Assert.equals(true, breeds.busy)
    await running
    Assert.equals(false, breeds.busy)
    Assert.equals([BreedsServiceTest.HOUND], breeds.rows)
    Assert.equals('The import is finished. It read 1 breeds.', breeds.notice)
  }

  async testKeepsTheTableWhenAnImportFails(): Promise<void> {
    const breeds = this.breeds(async () => { throw Behaviors.httpError(502, { code: 'breed-source-failed', message: 'No answer' }) })
    await breeds.open()
    await breeds.start()
    Assert.equals('No answer', breeds.problem)
    Assert.equals('', breeds.notice)
    Assert.equals(false, breeds.busy)
    Assert.equals([BreedsServiceTest.HOUND], breeds.rows)
  }

  private breeds(start: () => Promise<unknown>): BreedsService {
    this.breedsClient = { list: async () => ({ breeds: [BreedsServiceTest.HOUND], total: 1 }), start } as unknown as BreedsClient
    this.taskScheduler = { render: async () => {} } as unknown as TaskScheduler
    return this.construct(BreedsService)
  }
}
