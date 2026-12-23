import type { BreedCountList } from '/models/BreedCountList.ts'
import type { ImportReport } from '/models/ImportReport.ts'

@HTTPClient
export default class BreedsClient {
  @GetRequest("/breed-counts")
  async list(): Promise<BreedCountList | void> {}

  @PostRequest("/breed-imports")
  async start(): Promise<ImportReport | void> {}
}
