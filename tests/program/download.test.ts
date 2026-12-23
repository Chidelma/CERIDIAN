import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import FakeBreedService from '../support/FakeBreedService'

const SECONDS = 1
let service: FakeBreedService

beforeEach(() => {
  service = new FakeBreedService()
})

afterEach(async () => {
  await service.stop()
})

const download = async (address = service.address) => {
  const program = join(import.meta.dir, '../../server/helpers/BreedDownload.py')
  const stdin = new Blob([JSON.stringify({ method: 'download', arguments: [address, SECONDS] })])
  const child = Bun.spawn(['python3', program], { stdin, stdout: 'pipe', stderr: 'inherit' })
  const text = await new Response(child.stdout).text()
  expect(await child.exited).toBe(0)
  return JSON.parse(text)
}

describe('the download program', () => {
  test('gives the whole answer', async () => {
    service.giveText('hello é')
    expect(await download()).toEqual({ outcome: 'read', body: 'hello é' })
  })

  test('names an error answer and a closed port', async () => {
    service.fail()
    expect(await download()).toEqual({ outcome: 'failed' })
    expect(await download('http://127.0.0.1:1/')).toEqual({ outcome: 'failed' })
  })

  test('stops at 256 KiB', async () => {
    service.giveText('x'.repeat(262144))
    expect((await download()).outcome).toBe('read')
    service.giveText('x'.repeat(262145))
    expect(await download()).toEqual({ outcome: 'large' })
  })

  test('stops a silent service and a service that sends drop by drop', async () => {
    const start = Date.now()
    service.hang()
    expect(await download()).toEqual({ outcome: 'slow' })
    service.drip()
    expect(await download()).toEqual({ outcome: 'slow' })
    expect(Date.now() - start).toBeLessThan(4000)
  })
})
