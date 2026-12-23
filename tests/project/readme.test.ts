import { expect, test } from 'bun:test'
import { join } from 'node:path'

const readme = await Bun.file(join(import.meta.dir, '../../README.md')).text()

test('the README says what the project is, how to run and test it, and its state', () => {
  const headings = readme.split('\n').filter((line) => line.startsWith('## '))
  expect(headings).toEqual(expect.arrayContaining(['## Install', '## Run', '## Test', '## State']))
})
