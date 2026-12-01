import { Buffer } from 'node:buffer'
import edge from '../functions/index.ts'
import { tutorLimits } from './src/lib/tutor-config.ts'

export function attachLocalEdge(server) {
  server.middlewares.use((incoming, outgoing, next) => {
    const url = new URL(incoming.url ?? '/', `http://${incoming.headers.host ?? 'localhost'}`)
    if (!url.pathname.startsWith('/api/')) return next()

    async function respond() {
      const headers = new Headers()
      for (const [name, value] of Object.entries(incoming.headers)) {
        if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value)
      }

      let body
      if (incoming.method !== 'GET' && incoming.method !== 'HEAD') {
        const chunks = []
        let size = 0
        for await (const chunk of incoming) {
          size += chunk.length
          if (size <= tutorLimits.requestBytes) chunks.push(chunk)
        }
        if (size > tutorLimits.requestBytes) {
          outgoing.writeHead(413, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          outgoing.end(JSON.stringify({ error: '请求内容过长。' }))
          return
        }
        body = Buffer.concat(chunks)
      }

      const request = new Request(url, { method: incoming.method, headers, body })
      const response = await edge.fetch(request, { Assets: { fetch: () => Promise.resolve(new Response(null, { status: 404 })) } })
      outgoing.writeHead(response.status, Object.fromEntries(response.headers))
      outgoing.end(Buffer.from(await response.arrayBuffer()))
    }

    void respond().catch(next)
  })
}
