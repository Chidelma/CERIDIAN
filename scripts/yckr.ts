import BreedDatabase from './BreedDatabase'
import YckrCommand from './YckrCommand'

const [file, ...options] = process.argv.slice(2)
const child = Bun.spawn(YckrCommand.of(options), {
  env: { ...process.env, BREEDS_DATABASE: await BreedDatabase.prepare(file) },
  stdio: ['inherit', 'inherit', 'inherit'],
})
process.on('SIGTERM', () => child.kill())
process.on('SIGINT', () => child.kill('SIGINT'))
process.exit(await child.exited)
