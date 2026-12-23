import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import ImportRunner from '../support/ImportRunner'

let runner: ImportRunner

beforeAll(async () => {
  runner = await ImportRunner.start(18497)
}, 30000)

afterAll(async () => {
  await runner?.stop()
})

const names = Array.from({ length: 230 }, (_, index) => `breed ${String(index).padStart(3, '0')}`)
const saved = [...names.map((name): [string, number] => [name, 0]), ['hound', 2]]

describe('the routes', () => {
  test('the list is empty before the first import', async () => {
    const answer = await fetch(`${runner.app.address}/breed-counts`)
    expect(answer.status).toBe(200)
    expect(await answer.json()).toEqual({ breeds: [], total: 0 })
  })

  test('an import saves every breed', async () => {
    runner.service.give({ ...Object.fromEntries(names.map((name) => [name, []])), hound: ['afghan', 'basset'] })
    expect(await runner.post()).toEqual({ status: 201, body: { imported: 231 } })
    expect(await runner.counts()).toEqual(saved)
  })

  test('two imports at the same time keep each breed once', async () => {
    expect((await Promise.all([runner.run(), runner.run()])).map(({ good }) => good)).toEqual([true, true])
    expect(await runner.counts()).toEqual(saved)
  })

  test('each failure has its own answer and keeps the saved breeds', async () => {
    runner.service.fail()
    expect(await runner.post()).toEqual({ status: 502, body: { code: 'breed-source-failed', message: 'The breed service could not be read.' } })
    runner.service.giveText('<html>')
    expect(await runner.post()).toMatchObject({ status: 502, body: { code: 'breed-answer-rejected' } })
    runner.service.give({ pug: [] }, 'error')
    expect(await runner.post()).toMatchObject({ status: 502, body: { code: 'breed-answer-rejected' } })
    runner.service.giveText('x'.repeat(300000))
    expect(await runner.post()).toMatchObject({ status: 502, body: { code: 'breed-answer-rejected' } })
    runner.service.hang()
    expect(await runner.post()).toMatchObject({ status: 504, body: { code: 'breed-source-slow' } })
    runner.service.drip()
    expect(await runner.post()).toMatchObject({ status: 504, body: { code: 'breed-source-slow' } })
    expect(await runner.counts()).toEqual(saved)
  }, 15000)

  test('a missing table gives a general message', async () => {
    const database = new Database(runner.app.database)
    database.run('DROP TABLE breeds')
    database.close()
    const answer = await fetch(`${runner.app.address}/breed-counts`)
    expect(answer.status).toBe(500)
    expect(await answer.json()).toMatchObject({ code: 'unexpected-error' })
  })
})
