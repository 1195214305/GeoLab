export const tutorPath = '/api/ai/tutor'

export const qwenRegions = {
  beijing: { label: '华北 2（北京）', host: 'dashscope.aliyuncs.com' },
  singapore: { label: '新加坡', host: 'dashscope-intl.aliyuncs.com' },
  hongkong: { label: '中国香港', host: 'cn-hongkong.dashscope.aliyuncs.com' },
  virginia: { label: '美国（弗吉尼亚）', host: 'dashscope-us.aliyuncs.com' },
} as const

export type QwenRegion = keyof typeof qwenRegions

export function isQwenRegion(value: unknown): value is QwenRegion {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(qwenRegions, value)
}

export const defaultTutorSettings = {
  region: 'beijing' as QwenRegion,
  model: 'qwen-turbo',
}

export const tutorLimits = {
  questionLength: 2000,
  answerLength: 5000,
  historyMessages: 6,
  requestBytes: 96 * 1024,
  modelLength: 128,
} as const

export interface TutorMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface TutorSettings {
  apiKey: string
  region: QwenRegion
  model: string
}
