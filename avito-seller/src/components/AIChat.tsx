import { useState, useRef, useEffect } from 'react'
import { chatWithAI, type ChatMessage } from '../api/llm'
import type { Item } from '../types'
import { Button, Spinner } from './UI'
import styles from './AIChat.module.css'

interface Props {
  item: Partial<Item>
}

export default function AIChat({ item }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const userMsg: ChatMessage = { role: 'user', content: input.trim() }
    setInput('')
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)
    setError(null)
    try {
      const reply = await chatWithAI([...messages, userMsg], item)
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch (e) {
      setError('Не удалось получить ответ от AI. Проверьте настройки LLM.')
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className={styles.chat}>
      <div className={styles.header}>
        <div className={styles.headerIcon}>✦</div>
        <div>
          <h3 className={styles.title}>AI-ассистент</h3>
          <p className={styles.subtitle}>Задайте вопрос об объявлении</p>
        </div>
      </div>

      <div className={styles.messages}>
        {messages.length === 0 && (
          <div className={styles.empty}>
            <p>Задайте вопрос — AI знает всё о вашем объявлении и поможет его улучшить.</p>
            <div className={styles.suggestions}>
              {['Как улучшить заголовок?', 'Какие детали стоит добавить?', 'Как правильно указать цену?'].map((s) => (
                <button key={s} className={styles.suggestion} onClick={() => setInput(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`${styles.message} ${styles[`message--${msg.role}`]}`}>
            {msg.role === 'assistant' && <span className={styles.msgIcon}>✦</span>}
            <div className={styles.msgContent}>{msg.content}</div>
          </div>
        ))}
        {loading && (
          <div className={`${styles.message} ${styles['message--assistant']}`}>
            <span className={styles.msgIcon}>✦</span>
            <div className={styles.typing}>
              <span /><span /><span />
            </div>
          </div>
        )}
        {error && <p className={styles.error}>{error}</p>}
        <div ref={bottomRef} />
      </div>

      <div className={styles.inputRow}>
        <textarea
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Написать сообщение..."
          rows={2}
          disabled={loading}
        />
        <button
          className={styles.sendBtn}
          onClick={send}
          disabled={loading || !input.trim()}
        >
          {loading ? <Spinner size={18} /> : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}
