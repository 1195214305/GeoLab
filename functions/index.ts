import { handleTutor } from './ai/tutor'
import { tutorPath } from '../frontend/src/lib/tutor-config'

interface Env {
  Assets: { fetch(request: Request): Promise<Response> }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)

    if (pathname === tutorPath) return handleTutor(request)

    if (pathname === '/api/health' && request.method === 'GET') {
      return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (pathname.startsWith('/api/')) {
      return Response.json(
        { error: '接口不存在。' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    return env.Assets.fetch(request)
  },
}
