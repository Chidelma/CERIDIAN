import FakeBreedService from './FakeBreedService'
import RunningApp from './RunningApp'

const service = new FakeBreedService()
const names = Array.from({ length: 12 }, (_, index) => `breed ${String(index + 1).padStart(2, '0')}`)
service.giveLater({ ...Object.fromEntries(names.map((name) => [name, []])), 'a <b>hound</b>': ['afghan', 'basset'] }, 700)
const app = await RunningApp.start(18495, service.address)
const stop = async () => {
  await app.stop()
  await service.stop()
  process.exit(0)
}
process.on('SIGTERM', stop)
process.on('SIGINT', stop)
