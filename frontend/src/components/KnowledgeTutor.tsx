import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Send, X } from 'lucide-react'
import type { KnowledgePoint } from '../data/knowledge'
import { useSettings } from '../store/settings'
import { tutorLimits, type TutorMessage } from '../lib/tutor-config'
import { requestTutor } from '../lib/tutor'

export default function KnowledgeTutor({ point }: { point: KnowledgePoint }) {
  const settings = useSettings()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<TutorMessage[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const questionField = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) close.current?.focus()
  }, [open])

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, pending, open])

  function dismiss() {
    setOpen(false)
    requestAnimationFrame(() => trigger.current?.focus())
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const question = input.trim()
    if (!question || pending || !settings.apiKey) return

    questionField.current?.focus()
    setInput('')
    setError('')
    setPending(question)
    try {
      const history = messages.slice(-tutorLimits.historyMessages).map(message => ({
        ...message,
        content: message.content.slice(0, tutorLimits.answerLength),
      }))
      const answer = await requestTutor(settings, { mode: 'chat', knowledgeId: point.id, question, history })
      setMessages(previous => [...previous, { role: 'user', content: question }, { role: 'assistant', content: answer }])
    } catch (cause) {
      setError((cause as Error).message)
      setInput(question)
    } finally {
      setPending('')
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        ref={trigger}
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-4 font-medium text-white shadow-lg sm:bottom-6 sm:right-6"
      >
        <MessageCircle size={20} aria-hidden="true" /> 千问辅导
      </button>
    )
  }

  return (
    <section
      aria-labelledby="knowledge-tutor-title"
      onKeyDown={event => { if (event.key === 'Escape') dismiss() }}
      className="fixed inset-x-3 bottom-3 z-50 flex h-[32rem] max-h-[calc(100dvh-1.5rem)] flex-col rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-96"
    >
      <header className="flex items-center justify-between gap-3 border-b border-[var(--border-color)] px-4 py-3">
        <div>
          <h2 id="knowledge-tutor-title" className="font-semibold text-[var(--text-primary)]">千问辅导</h2>
          <p className="text-sm text-[var(--text-secondary)]">{point.title}</p>
        </div>
        <button ref={close} type="button" aria-label="关闭千问辅导" onClick={dismiss} className="grid h-11 w-11 place-items-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]">
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <div role="log" aria-label="辅导对话" ref={log} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {!messages.length && !pending && (
          <p className="text-sm leading-6 text-[var(--text-secondary)]">可以询问原理、解题步骤，或请千问解释你在演示中看到的现象。</p>
        )}
        {[...messages, ...(pending ? [{ role: 'user', content: pending }] : [])].map((message, index) => (
          <p key={index} className={`max-w-[92%] whitespace-pre-wrap break-words rounded-md px-3 py-2 text-sm leading-6 ${message.role === 'user'
            ? 'ml-auto bg-[var(--accent)] text-white'
            : 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'}`}>
            <span className="sr-only">{message.role === 'user' ? '你：' : '千问：'}</span>
            {message.content}
          </p>
        ))}
        {pending && <p className="text-sm text-[var(--text-secondary)]">正在等待千问回复…</p>}
      </div>

      <form onSubmit={send} className="border-t border-[var(--border-color)] p-3">
        {error && <p role="alert" className="mb-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
        {settings.apiKey ? (
          <div className="flex gap-2">
            <input
              ref={questionField}
              aria-label="地理问题"
              placeholder="输入地理问题…"
              value={input}
              onChange={event => setInput(event.target.value)}
              maxLength={tutorLimits.questionLength}
              readOnly={Boolean(pending)}
              className="min-w-0 flex-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 text-base text-[var(--text-primary)]"
            />
            <button type="submit" aria-label="发送问题" disabled={!input.trim() || Boolean(pending)} className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[var(--accent)] text-white disabled:opacity-50">
              <Send size={18} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <Link to="/settings" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-[var(--accent)] hover:underline">
            前往设置添加百炼 API Key
          </Link>
        )}
      </form>
    </section>
  )
}
