import { getKnowledgePointById } from '../../frontend/src/data/knowledge'
import {
  isQwenRegion,
  qwenRegions,
  tutorLimits,
  type TutorMessage,
} from '../../frontend/src/lib/tutor-config'

const noStore = { 'Cache-Control': 'no-store' }

function fail(status: number, error: string, headers: HeadersInit = noStore) {
  return Response.json({ error }, { status, headers })
}

function validHistory(value: unknown): value is TutorMessage[] {
  return Array.isArray(value)
    && value.length <= tutorLimits.historyMessages
    && value.length % 2 === 0
    && value.every((message, index) => {
      const role = index % 2 === 0 ? 'user' : 'assistant'
      const limit = role === 'user' ? tutorLimits.questionLength : tutorLimits.answerLength
      return message?.role === role
        && typeof message.content === 'string'
        && message.content.length <= limit
    })
}

export async function handleTutor(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return fail(405, '请使用 POST 请求。', { ...noStore, Allow: 'POST' })
  }
  const origin = request.headers.get('Origin')
  if (origin && origin !== new URL(request.url).origin) {
    return fail(403, '仅支持从 GeoLab 页面发起请求。')
  }
  const apiKey = request.headers.get('Authorization')?.match(/^Bearer ([\x21-\x7E]{1,512})$/i)?.[1]
  if (!apiKey) {
    return fail(401, '请在设置中填写有效格式的百炼 API Key。')
  }
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return fail(415, '请求格式必须为 JSON。')
  }
  if (Number(request.headers.get('Content-Length')) > tutorLimits.requestBytes) {
    return fail(413, '请求内容过长。')
  }

  let payload: Record<string, unknown>
  try {
    const bytes = await request.arrayBuffer()
    if (bytes.byteLength > tutorLimits.requestBytes) return fail(413, '请求内容过长。')
    const parsed = JSON.parse(new TextDecoder().decode(bytes))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fail(400, '请求内容必须为 JSON 对象。')
    }
    payload = parsed
  } catch {
    return fail(400, '无法读取请求内容。')
  }

  const { mode, region, model } = payload
  if (!isQwenRegion(region)) return fail(400, '请选择 API Key 所属的百炼地域。')
  if (typeof model !== 'string' || !model || model.length > tutorLimits.modelLength || !/^[\w.:-]+$/.test(model)) {
    return fail(400, '请输入有效的百炼模型 ID。')
  }

  const isConnectionTest = mode === 'test'
  let messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
  if (isConnectionTest) {
    messages = [{ role: 'user', content: '请只回复 OK。' }]
  } else {
    const { knowledgeId, question, history } = payload
    if (mode !== 'chat' || typeof knowledgeId !== 'string'
      || typeof question !== 'string' || !question.trim()
      || question.length > tutorLimits.questionLength || !validHistory(history)) {
      return fail(400, '问题、知识点或对话记录格式有误。')
    }
    const point = getKnowledgePointById(knowledgeId)
    if (!point) return fail(404, '未找到这个知识点。')

    messages = [
      {
        role: 'system',
        content: [
          '你是高中地理辅导老师。用简洁的中文解释问题，结合地理原理和实例，计算题分步说明。',
          `当前知识点：${point.title}`,
          `知识点描述：${point.description}`,
          `关键词：${point.keywords.join('、')}`,
        ].join('\n'),
      },
      ...history.map(({ role, content }) => ({ role, content })),
      { role: 'user', content: question.trim() },
    ]
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : undefined
  let timeout: ReturnType<typeof setTimeout> | undefined
  try {
    const deadline = new Promise<Response>(resolve => {
      timeout = setTimeout(() => {
        resolve(fail(504, '等待百炼响应超时，请稍后重试。'))
        controller?.abort()
      }, 25_000)
    })
    return await Promise.race([
      callQwen(qwenRegions[region].host, apiKey, model, messages, isConnectionTest, controller?.signal),
      deadline,
    ])
  } catch {
    return fail(502, '无法读取百炼响应，请稍后重试。')
  } finally {
    clearTimeout(timeout)
  }
}

async function callQwen(
  host: string,
  apiKey: string,
  model: string,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  isConnectionTest: boolean,
  signal?: AbortSignal,
) {
  const upstream = await fetch(`https://${host}/compatible-mode/v1/chat/completions`, {
    method: 'POST',
    redirect: 'manual',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: isConnectionTest ? 16 : 800,
      stream: false,
    }),
  })

  if (!upstream.ok) {
    await upstream.body?.cancel().catch(() => {})
    switch (upstream.status) {
      case 400:
      case 404:
        return fail(400, '百炼拒绝了请求，请确认模型 ID 和所选地域支持此模型。')
      case 401:
      case 403:
        return fail(upstream.status, '百炼鉴权失败，请检查 API Key、所属地域与模型权限。')
      case 429:
        return fail(429, '已达到百炼限流或额度限制，请检查账户配额。')
      default:
        return fail(502, '百炼暂未能处理请求，请稍后重试。')
    }
  }

  const result = await upstream.json()
  const answer = result?.choices?.[0]?.message?.content
  if (typeof answer !== 'string' || !answer.trim()) {
    return fail(502, '模型没有返回文本，请在设置中核对模型。')
  }
  return Response.json(
    isConnectionTest ? { status: 'ok' } : { answer: answer.trim() },
    { headers: noStore },
  )
}
