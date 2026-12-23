import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import ImportRunner from '../support/ImportRunner'

let runner: ImportRunner

beforeEach(async () => {
  runner = await ImportRunner.start(18496)
}, 30000)

afterEach(async () => {
  await runner?.stop()
})

describe('faults of the first version', () => {
  test('a second import keeps each breed once', async () => {
    runner.service.give({ hound: ['afghan'], pug: [] })
    expect((await runner.run()).good).toBe(true)
    runner.service.give({ hound: ['afghan', 'basset'], pug: [] })
    expect((await runner.run()).good).toBe(true)
    expect(await runner.counts()).toEqual([['hound', 2], ['pug', 0]])
  })

  test('a failed import says that it failed', async () => {
    runner.service.fail()
    expect((await runner.run()).good).toBe(false)
  })

  test('a silent service ends the import in time', async () => {
    runner.service.hang()
    const start = Date.now()
    const { good } = await Promise.race([runner.run(), Bun.sleep(8000).then(() => ({ good: true }))])
    expect(Date.now() - start).toBeLessThan(6000)
    expect(good).toBe(false)
  }, 15000)

  test('a wrong answer changes nothing', async () => {
    runner.service.give({ pug: 'not a list' })
    await runner.run()
    expect(await runner.counts()).toEqual([])
  })
})
