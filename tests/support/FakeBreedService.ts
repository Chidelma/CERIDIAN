import type { Server } from 'bun'

export default class FakeBreedService {
  private readonly server: Server<undefined>
  private answer: () => Response | Promise<Response> = () => new Response(null, { status: 500 })

  constructor() {
    this.server = Bun.serve({ hostname: '127.0.0.1', port: 0, idleTimeout: 60, fetch: () => this.answer() })
  }

  get address(): string {
    return `http://127.0.0.1:${this.server.port}/breeds`
  }

  give(breeds: unknown, status = 'success'): void {
    this.answer = () => Response.json({ status, message: breeds })
  }

  giveText(text: string): void {
    this.answer = () => new Response(text)
  }

  fail(): void {
    this.answer = () => new Response('broken', { status: 500 })
  }

  hang(): void {
    this.answer = () => new Promise(() => {})
  }

  drip(): void {
    const drops = new ReadableStream({
      async pull(controller) {
        await Bun.sleep(200)
        controller.enqueue(new TextEncoder().encode(' '))
      },
    })
    this.answer = () => new Response(drops)
  }

  giveLater(breeds: unknown, milliseconds: number): void {
    this.answer = async () => {
      await Bun.sleep(milliseconds)
      return Response.json({ status: 'success', message: breeds })
    }
  }

  async stop(): Promise<void> {
    await this.server.stop(true)
  }
}
