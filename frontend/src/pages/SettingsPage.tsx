import { useState } from 'react'
import { ArrowUpRight, Check, Eye, EyeOff, KeyRound, Plug, Trash2 } from 'lucide-react'
import { useSettings } from '../store/settings'
import { qwenRegions, tutorLimits, type QwenRegion, type TutorSettings } from '../lib/tutor-config'
import { requestTutor } from '../lib/tutor'

const field = 'min-w-0 w-full rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-[var(--text-primary)]'
const action = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50'

export default function SettingsPage() {
  const { apiKey, region, model, save } = useSettings()
  const [draft, setDraft] = useState<TutorSettings>({ apiKey, region, model })
  const [visible, setVisible] = useState(false)
  const [testing, setTesting] = useState(false)
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>()
  const ready = Boolean(draft.apiKey.trim() && draft.model.trim())

  function edit(values: Partial<TutorSettings>) {
    setDraft(current => ({ ...current, ...values }))
    setFeedback(undefined)
  }

  function currentSettings() {
    return { ...draft, apiKey: draft.apiKey.trim(), model: draft.model.trim() }
  }

  function clearKey() {
    save({ apiKey: '', region, model })
    edit({ apiKey: '' })
    setVisible(false)
    setFeedback({ text: '已清除 API Key。' })
  }

  async function testConnection() {
    setTesting(true)
    setFeedback(undefined)
    try {
      await requestTutor(currentSettings(), { mode: 'test' })
      setFeedback({ text: '连接成功，百炼模型已返回有效响应。' })
    } catch (error) {
      setFeedback({ text: (error as Error).message, error: true })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-16">
      <header className="mb-7 border-b border-[var(--border-color)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">千问辅导设置</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
          使用自己的阿里云百炼 API Key，在知识点页面向千问提问。
        </p>
      </header>

      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <form onSubmit={event => {
          event.preventDefault()
          save(currentSettings())
          setVisible(false)
          setFeedback({ text: '已保存到当前标签页。' })
        }}>
          <fieldset disabled={testing} className="min-w-0 space-y-5">
            <div>
              <label htmlFor="tutor-key" className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                <KeyRound size={16} aria-hidden="true" /> API Key
              </label>
              <div className="relative">
                <input
                  id="tutor-key"
                  type={visible ? 'text' : 'password'}
                  value={draft.apiKey}
                  onChange={event => edit({ apiKey: event.target.value })}
                  placeholder="粘贴百炼 API Key"
                  maxLength={512}
                  autoComplete="off"
                  spellCheck={false}
                  className={`${field} pr-12`}
                />
                <button
                  type="button"
                  aria-label={visible ? '隐藏 API Key' : '显示 API Key'}
                  onClick={() => setVisible(current => !current)}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-[var(--text-secondary)]"
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tutor-region" className="mb-2 block text-sm font-medium text-[var(--text-primary)]">百炼地域</label>
                <select id="tutor-region" value={draft.region} onChange={event => edit({ region: event.target.value as QwenRegion })} className={field}>
                  {Object.entries(qwenRegions).map(([id, item]) => (
                    <option key={id} value={id}>{item.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tutor-model" className="mb-2 block text-sm font-medium text-[var(--text-primary)]">模型 ID</label>
                <input
                  id="tutor-model"
                  value={draft.model}
                  onChange={event => edit({ model: event.target.value })}
                  maxLength={tutorLimits.modelLength}
                  autoComplete="off"
                  spellCheck={false}
                  className={field}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={!ready} className={`${action} bg-[var(--accent)] text-white`}>
                <Check size={16} /> 保存设置
              </button>
              <button type="button" onClick={testConnection} disabled={!ready} className={`${action} border border-[var(--border-color)] text-[var(--text-primary)]`}>
                <Plug size={16} /> {testing ? '正在连接…' : '测试连接'}
              </button>
              {apiKey && (
                <button type="button" onClick={clearKey} className={`${action} text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]`}>
                  <Trash2 size={16} /> 清除密钥
                </button>
              )}
            </div>
          </fieldset>
          <p role="status" className={`mt-4 min-h-5 text-sm ${feedback?.error ? 'text-red-600 dark:text-red-400' : 'text-[var(--text-secondary)]'}`}>
            {feedback?.text}
          </p>
        </form>

        <aside className="border-t border-[var(--border-color)] pt-5 text-sm leading-6 text-[var(--text-secondary)] sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <h2 className="font-semibold text-[var(--text-primary)]">使用百炼控制台创建密钥</h2>
          <p className="mt-2">选择密钥所属地域，并填写该地域支持的千问文本模型 ID。测试会向百炼发送一次短请求。</p>
          <p className="mt-3">保存仅对当前标签页生效。提问时，边缘函数将密钥转发给所选地域的官方百炼接口。</p>
          <a href="https://bailian.console.aliyun.com/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline">
            打开百炼控制台 <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </aside>
      </div>
    </div>
  )
}
