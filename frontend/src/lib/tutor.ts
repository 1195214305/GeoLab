import { tutorPath, type TutorMessage, type TutorSettings } from './tutor-config'

type TutorRequest =
  | { mode: 'test' }
  | { mode: 'chat'; knowledgeId: string; question: string; history: TutorMessage[] }

export async function requestTutor(settings: TutorSettings, request: { mode: 'test' }): Promise<void>
export async function requestTutor(settings: TutorSettings, request: Extract<TutorRequest, { mode: 'chat' }>): Promise<string>
export async function requestTutor(settings: TutorSettings, request: TutorRequest): Promise<void | string> {
  let response: Response
  try {
    response = await fetch(tutorPath, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({ ...request, region: settings.region, model: settings.model }),
    })
  } catch {
    throw new Error('无法连接 GeoLab 边缘接口，请检查网络后重试。')
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof result?.error === 'string' ? result.error : `边缘接口请求失败（HTTP ${response.status}）。`)
  }
  if (request.mode === 'test' && result?.status === 'ok') return
  if (request.mode === 'chat' && typeof result?.answer === 'string' && result.answer.trim()) return result.answer
  throw new Error('边缘接口返回了无法识别的响应，请检查部署配置。')
}
