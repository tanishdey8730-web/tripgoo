import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { jsPDF } from 'jspdf'
import { api } from '../utils/api.js'

function safeNum(v, fallback = 0) {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

export function AIPlannerPage() {
  const [destination, setDestination] = useState('')
  const [budget, setBudget] = useState(50000)
  const [days, setDays] = useState(4)
  const [travelers, setTravelers] = useState(2)
  const [interests, setInterests] = useState('food, culture, nature')

  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState(null)

  const [thread, setThread] = useState([
    { role: 'assistant', content: 'Tell me your destination and preferences, and I’ll build an itinerary.' },
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const normalized = useMemo(() => {
    return {
      destination: destination.trim(),
      budget: safeNum(budget, 0),
      days: safeNum(days, 1),
      travelers: safeNum(travelers, 1),
      interests: interests
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 20),
    }
  }, [budget, days, destination, interests, travelers])

  async function generate() {
    if (!normalized.destination) {
      toast.error('Destination is required')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/ai/plan', normalized)
      setPlan(res.plan)
      toast.success('Itinerary generated')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to generate')
    } finally {
      setLoading(false)
    }
  }

  async function sendChat(e) {
    e.preventDefault()
    const msg = chatInput.trim()
    if (!msg) return
    setChatInput('')
    const nextThread = [...thread, { role: 'user', content: msg }]
    setThread(nextThread)
    setChatLoading(true)
    try {
      const res = await api.post('/ai/chat', { thread: nextThread })
      setThread((t) => [...t, { role: 'assistant', content: res.message }])
    } catch (e2) {
      toast.error(e2.response?.data?.message || 'Chat failed')
    } finally {
      setChatLoading(false)
    }
  }

  async function save() {
    if (!plan) {
      toast.error('Generate a plan first')
      return
    }
    try {
      const title = plan.title || `${normalized.destination} • ${normalized.days} days`
      const res = await api.post('/ai/itineraries/me', {
        title,
        ...normalized,
        plan,
        messages: thread,
      })
      toast.success(res.message || 'Saved')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Save failed')
    }
  }

  function exportPdf() {
    if (!plan) {
      toast.error('Generate a plan first')
      return
    }
    const doc = new jsPDF()
    let y = 12
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text(plan.title || 'TripGo Itinerary', 12, y)
    y += 8
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.text(`Destination: ${plan.destination || normalized.destination}`, 12, y)
    y += 6
    if (plan.summary) {
      const lines = doc.splitTextToSize(String(plan.summary), 180)
      doc.text(lines, 12, y)
      y += lines.length * 5 + 2
    }
    const est = plan.estimatedBudget
    if (est?.total != null) {
      doc.text(`Estimated Budget (${est.currency || 'INR'}): ${est.total}`, 12, y)
      y += 6
    }

    const daysArr = plan.days || []
    for (const d of daysArr) {
      if (y > 270) {
        doc.addPage()
        y = 12
      }
      doc.setFont('helvetica', 'bold')
      doc.text(`Day ${d.day}: ${d.theme || ''}`, 12, y)
      y += 6
      doc.setFont('helvetica', 'normal')
      for (const s of d.schedule || []) {
        const line = `${s.time || ''} ${s.title || ''} — ${s.details || ''}`
        const lines = doc.splitTextToSize(line, 180)
        doc.text(lines, 12, y)
        y += lines.length * 5
        if (y > 280) {
          doc.addPage()
          y = 12
        }
      }
      y += 4
    }

    doc.save(`tripgo_itinerary_${Date.now()}.pdf`)
  }

  return (
    <main className="page">
      <div className="grid-2">
        <section className="card">
          <h2 className="h2">AI Travel Planner</h2>
          <p className="muted">
            Enter trip details and generate a day-wise itinerary with hotels, restaurants, activities and an estimated budget.
          </p>

          <div className="form">
            <label className="field">
              <span>Destination</span>
              <input className="input" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. Dubai" />
            </label>
            <div className="grid-2" style={{ gap: 12 }}>
              <label className="field">
                <span>Budget (INR)</span>
                <input className="input" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} />
              </label>
              <label className="field">
                <span>Days</span>
                <input className="input" type="number" min={1} max={30} value={days} onChange={(e) => setDays(e.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>Travelers</span>
              <input className="input" type="number" min={1} max={20} value={travelers} onChange={(e) => setTravelers(e.target.value)} />
            </label>
            <label className="field">
              <span>Interests (comma separated)</span>
              <input className="input" value={interests} onChange={(e) => setInterests(e.target.value)} />
            </label>
            <button className="btn full" onClick={generate} disabled={loading}>
              {loading ? 'Generating…' : 'Generate itinerary'}
            </button>
            <div className="row">
              <button className="btn btn-ghost" onClick={save} disabled={!plan}>
                Save itinerary
              </button>
              <button className="btn btn-ghost" onClick={exportPdf} disabled={!plan}>
                Export PDF
              </button>
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="h2">AI Chat</h2>
          <div className="chat-box">
            {thread.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role === 'user' ? 'me' : ''}`}>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                  {m.role === 'user' ? 'You' : 'TripGo AI'}
                </div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
              </div>
            ))}
            {chatLoading && <div className="muted">Thinking…</div>}
          </div>
          <form className="row" onSubmit={sendChat} style={{ marginTop: 12 }}>
            <input className="input" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask to refine the itinerary…" />
            <button className="btn" type="submit">
              Send
            </button>
          </form>
        </section>
      </div>

      {plan && (
        <section className="card" style={{ marginTop: 14 }}>
          <h2 className="h2" style={{ marginBottom: 6 }}>
            {plan.title || 'Itinerary'}
          </h2>
          <div className="muted">{plan.summary}</div>

          <div className="dash-grid" style={{ marginTop: 12 }}>
            <div className="dash-stat">
              <div className="muted">Estimated total</div>
              <div className="dash-num">
                {plan.estimatedBudget?.currency || 'INR'} {Number(plan.estimatedBudget?.total || 0).toLocaleString()}
              </div>
            </div>
            <div className="dash-stat">
              <div className="muted">Hotels</div>
              <div className="dash-num">{plan.recommendations?.hotels?.length || 0}</div>
            </div>
            <div className="dash-stat">
              <div className="muted">Activities</div>
              <div className="dash-num">{plan.recommendations?.activities?.length || 0}</div>
            </div>
          </div>

          <div className="booking-list" style={{ marginTop: 12 }}>
            {(plan.days || []).map((d) => (
              <div key={d.day} className="booking-row" style={{ alignItems: 'start' }}>
                <div style={{ width: 90 }}>
                  <div className="badge">DAY {d.day}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 900 }}>{d.theme}</div>
                  <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
                    {(d.schedule || []).map((s, idx) => (
                      <div key={idx} className="kv">
                        <span className="muted">{s.time}</span>
                        <span style={{ flex: 1 }}>
                          <b>{s.title}</b> — <span className="muted">{s.details}</span>
                        </span>
                        <span className="muted">₹{Number(s.estimatedCost || 0).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

