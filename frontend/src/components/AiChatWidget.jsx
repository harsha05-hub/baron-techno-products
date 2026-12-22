import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Bot,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import { api } from '../api/client.js'

const DEFAULT_SUGGESTIONS = [
  'Which RO plant capacity is best for my office or school?',
  'What water purifiers do you offer for home use?',
  'How can I solve hard water scaling in my pipes?',
  'Where is Baron Techno Products located and what are your hours?',
  'How do I request a quotation or buy RO spare parts?',
]

function renderFormattedText(text) {
  const lines = String(text || '').split('\n')
  return lines.map((line, i) => {
    const trimmed = line.trim()
    if (!trimmed) {
      return <div key={i} style={{ height: 6 }} />
    }
    const isBullet = trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ')
    const content = isBullet ? trimmed.replace(/^(•|-|\*)\s*/, '') : line

    const parts = content.split(/(\*\*[^*]+\*\*)/g).map((seg, j) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return <strong key={j}>{seg.slice(2, -2)}</strong>
      }
      return <React.Fragment key={j}>{seg}</React.Fragment>
    })

    if (isBullet) {
      return (
        <div key={i} className="ai-bullet-line">
          <span className="ai-bullet-dot">•</span>
          <span>{parts}</span>
        </div>
      )
    }
    return (
      <div key={i} className="ai-text-line">
        {parts}
      </div>
    )
  })
}

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text:
    "Hi! I'm **Baron AI**, your virtual assistant for Baron Techno Products. Ask me anything about our **RO Plants, Domestic Purifiers, Water Softeners, Timers, Spare Parts, or Quotations** — or tap a quick question below!",
  links: [],
}

export default function AiChatWidget() {
  const [open, setOpen] = useState(false)
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS)
  const [aiMode, setAiMode] = useState('local_kb')
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [interactionId, setInteractionId] = useState(null)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    api
      .getChatSuggestions()
      .then((data) => {
        if (Array.isArray(data?.suggestions) && data.suggestions.length) {
          setSuggestions(data.suggestions)
        }
        if (data?.mode) setAiMode(data.mode)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
      setTimeout(() => inputRef.current?.focus(), 180)
    }
  }, [open, messages, sending])

  const sendMessage = async (rawText) => {
    const text = String(rawText || '').trim()
    if (!text || sending) return

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setSending(true)

    try {
      const res = await api.sendChatMessage({
        message: text,
        history: nextHistory
          .filter((m) => m.id !== 'welcome')
          .map((m) => ({ role: m.role, text: m.text })),
        interaction_id: interactionId,
      })
      if (res?.mode) setAiMode(res.mode)
      if (res?.interaction_id) setInteractionId(res.interaction_id)

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res?.reply || 'Please contact us at +91-7097212013 for assistance.',
          links: Array.isArray(res?.suggested_links) ? res.suggested_links : [],
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            "Sorry, I couldn't connect right now. Please try again or call us directly at **+91-7097212013**.",
          links: [{ label: 'Contact Page', to: '/contact' }],
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    sendMessage(input)
  }

  const resetChat = () => {
    setMessages([WELCOME_MESSAGE])
    setInteractionId(null)
    setInput('')
  }

  const showStarterChips = messages.length <= 1

  return (
    <div className="ai-widget-root">
      {open && (
        <section className="ai-chat-panel" role="dialog" aria-label="Baron AI Customer Assistant">
          <div className="ai-chat-header">
            <div className="ai-header-left">
              <span className="ai-avatar">
                <Sparkles size={18} />
              </span>
              <div>
                <div className="ai-title">Baron AI Assistant</div>
                <div className="ai-status">
                  <span className="ai-dot-live" />
                  {aiMode === 'gemini' ? 'Powered by Gemini AI' : 'Instant Support Agent'}
                </div>
              </div>
            </div>
            <div className="ai-header-actions">
              <button
                type="button"
                className="ai-icon-btn"
                onClick={resetChat}
                title="Start new conversation"
                aria-label="Reset chat"
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className="ai-icon-btn"
                onClick={() => setOpen(false)}
                title="Close chat"
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="ai-chat-body">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-msg-row ${msg.role === 'user' ? 'user' : 'assistant'}`}
              >
                {msg.role === 'assistant' && (
                  <span className="ai-msg-avatar">
                    <Bot size={14} />
                  </span>
                )}
                <div className="ai-msg-bubble">
                  {msg.role === 'assistant' ? renderFormattedText(msg.text) : msg.text}
                  {msg.links?.length > 0 && (
                    <div className="ai-msg-links">
                      {msg.links.map((lk) => (
                        <Link
                          key={lk.to}
                          to={lk.to}
                          className="ai-link-pill"
                          onClick={() => setOpen(false)}
                        >
                          {lk.label} <ArrowUpRight size={12} />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {showStarterChips && (
              <div className="ai-starters">
                <div className="ai-starters-label">Popular Questions</div>
                <div className="ai-starters-list">
                  {suggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="ai-starter-chip"
                      onClick={() => sendMessage(q)}
                    >
                      <MessageCircle size={13} />
                      <span>{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sending && (
              <div className="ai-msg-row assistant">
                <span className="ai-msg-avatar">
                  <Bot size={14} />
                </span>
                <div className="ai-msg-bubble ai-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form className="ai-chat-input-bar" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="ai-chat-input"
              placeholder="Ask about RO plants, prices, spares..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              className="ai-send-btn"
              disabled={!input.trim() || sending}
              aria-label="Send message"
            >
              <Send size={17} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`ai-launcher ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Baron AI Assistant"
      >
        <span className="ai-launcher-glow" aria-hidden="true" />
        {open ? <X size={20} /> : <Sparkles size={19} />}
        <span className="ai-launcher-text">{open ? 'Close AI' : 'Ask Baron AI'}</span>
      </button>
    </div>
  )
}
