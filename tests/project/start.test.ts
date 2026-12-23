import { expect, test } from 'bun:test'
import { join } from 'node:path'

const { scripts } = await Bun.file(join(import.meta.dir, '../../package.json')).json()

test('the start command does not watch the files, so no reload stops a request', () => {
  expect(scripts.start.split(' ')).toContain('--no-watch')
})
