import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'

export function AIAssistantPage() {
  const [loading, setLoading] = useState(true)
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)

  async function loadConversations() {
    const res = await api.get('/assistant/conversations')
    setConversations(res.conversations || [])
  }

  async function openConversation(id) {
    setActiveId(id)
    const res = await api.get(`/assistant/conversations/${encodeURIComponent(id)}`)
    setMessages(res.conversation?.messages || [])
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        await loadConversations()
      } catch (e) {
        toast.error(e.response?.data?.message || 'Failed to load conversations')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  async function send(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    setSending(true)
    setMessages((m) => [...m, { role: 'user', content: text }])
    try {
      const res = await api.post('/assistant/chat', { conversationId: activeId, message: text })
      if (!activeId) {
        setActiveId(res.conversationId)
        await loadConversations()
      }
      setMessages((m) => [...m, { role: 'assistant', content: res.message }])
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Assistant failed')
    } finally {
      setSending(false)
    }
  }

  async function newChat() {
    setActiveId(null)
    setMessages([{ role: 'assistant', content: 'Hi! What would you like help with—hotels, flights, trips, budgets, FAQs, or a booking?' }])
  }

  async function removeConversation(id) {
    if (!confirm('Delete this conversation?')) return
    try {
      const res = await api.del(`/assistant/conversations/${encodeURIComponent(id)}`)
      toast.success(res.message || 'Deleted')
      if (activeId === id) {
        setActiveId(null)
        setMessages([])
      }
      await loadConversations()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <main className="page">
      <div className="assistant-shell">
        <aside className="card assistant-side">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="h2" style={{ margin: 0 }}>
              AI Assistant
            </h2>
            <button className="btn btn-ghost" onClick={newChat} type="button">
              New
            </button>
          </div>
          <div className="muted" style={{ marginTop: 8, fontSize: 13 }}>
            Saved chats
          </div>
          {loading ? (
            <div className="muted" style={{ marginTop: 10 }}>
              Loading…
            </div>
          ) : (
            <div className="assistant-list" style={{ marginTop: 10 }}>
              {conversations.map((c) => (
                <div key={c._id} className={`assistant-item ${c._id === activeId ? 'on' : ''}`}>
                  <button className="assistant-open" onClick={() => openConversation(c._id)} type="button">
                    <div style={{ fontWeight: 900 }}>{c.title || 'TripGo Assistant'}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {new Date(c.updatedAt || c.createdAt).toLocaleString()}
                    </div>
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => removeConversation(c._id)}>
                    Delete
                  </button>
                </div>
              ))}
              {conversations.length === 0 && <div className="muted">No conversations yet.</div>}
            </div>
          )}
        </aside>

        <section className="card assistant-main">
          <div className="chat-box" style={{ maxHeight: 560 }}>
            {(messages || []).map((m, i) => (
              <div key={i} className={`chat-msg ${m.role === 'user' ? 'me' : ''}`}>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                  {m.role === 'user' ? 'You' : 'TripGo AI'}
                </div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
              </div>
            ))}
            {!messages?.length && (
              <div className="muted">
                Start a new chat and ask for hotel recommendations, flight suggestions, trip planning, budgets, discovery, FAQs, or booking help.
              </div>
            )}
            {sending && <div className="muted">Thinking…</div>}
          </div>

          <form className="row" onSubmit={send} style={{ marginTop: 12 }}>
            <input
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about travel in TripGo…"
            />
            <button className="btn" type="submit" disabled={sending}>
              Send
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}

