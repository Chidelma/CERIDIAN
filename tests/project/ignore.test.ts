import { expect, test } from 'bun:test'
import { join } from 'node:path'

const ignored = (await Bun.file(join(import.meta.dir, '../../.gitignore')).text()).split('\n')

test('the results of the component test stay out of git', () => {
  expect(ignored).toContain('test-results/')
})
