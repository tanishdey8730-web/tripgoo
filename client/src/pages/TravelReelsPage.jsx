import { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'
import { useAuth } from '../state/AuthContext.jsx'
import { useTranslation } from 'react-i18next'

function useIntersectionAutoplay({ muted, onView }) {
  const refs = useRef(new Map())

  function register(id) {
    return (el) => {
      if (!el) return
      refs.current.set(id, el)
    }
  }

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const vid = e.target
          if (!(vid instanceof HTMLVideoElement)) return
          if (e.isIntersecting && e.intersectionRatio > 0.7) {
            vid.muted = muted
            vid.play().catch(() => {})
            const id = vid.dataset.reelId
            if (id) onView?.(id)
          } else {
            vid.pause()
          }
        })
      },
      { threshold: [0.2, 0.7, 0.95] },
    )
    for (const el of refs.current.values()) io.observe(el)
    return () => io.disconnect()
  }, [muted, onView])

  return { register }
}

export function TravelReelsPage() {
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const [loading, setLoading] = useState(true)
  const [reels, setReels] = useState([])
  const [cursor, setCursor] = useState(null)
  const [muted, setMuted] = useState(true)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('trending') // trending | recommended

  async function load(initial = false) {
    setLoading(true)
    setError('')
    try {
      if (mode === 'recommended' && isAuthenticated) {
        const res = await api.get('/vx/reels/recommendations')
        setReels(res.reels || [])
        setCursor(null)
      } else {
        const res = await api.get(`/vx/reels?limit=10${initial || !cursor ? '' : `&cursor=${cursor}`}`)
        setReels((prev) => (initial ? res.reels || [] : [...prev, ...(res.reels || [])]))
        setCursor(res.nextCursor)
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load reels')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  const viewed = useRef(new Set())
  async function onView(id) {
    if (viewed.current.has(id)) return
    viewed.current.add(id)
    try {
      await api.post(`/vx/reels/${encodeURIComponent(id)}/view`, {})
    } catch {
      // ignore
    }
  }

  const { register } = useIntersectionAutoplay({ muted, onView })

  async function like(id) {
    try {
      const res = await api.post(`/vx/reels/${encodeURIComponent(id)}/like`, {})
      setReels((prev) => prev.map((r) => (r._id === id ? { ...r, likes: res.likes } : r)))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Like failed')
    }
  }

  async function save(id) {
    if (!isAuthenticated) {
      toast.error('Sign in to save')
      return
    }
    try {
      const res = await api.post(`/vx/reels/${encodeURIComponent(id)}/save`, {})
      toast.success(res.message || 'Saved')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Save failed')
    }
  }

  async function follow(handle) {
    if (!isAuthenticated) {
      toast.error('Sign in to follow')
      return
    }
    try {
      const res = await api.post('/vx/reels/follow', { handle })
      toast.success(res.message || 'Updated')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Follow failed')
    }
  }

  const share = async (r) => {
    const url = window.location.href
    const text = `${r.title} • ${r.destination}`
    if (navigator.share) {
      try {
        await navigator.share({ title: r.title, text, url })
      } catch {
        // ignore
      }
      return
    }
    await navigator.clipboard?.writeText(url)
    toast.success('Link copied')
  }

  return (
    <main className="reels">
      <header className="reels-top">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div>
            <div style={{ fontWeight: 900 }}>{t('reels.title')}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {t('reels.subtitle')}
            </div>
          </div>
          <div className="row" style={{ alignItems: 'center' }}>
            <button className="btn btn-ghost" type="button" onClick={() => setMuted((m) => !m)}>
              {muted ? t('reels.muted') : t('reels.sound')}
            </button>
            <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="trending">{t('reels.trending')}</option>
              <option value="recommended">{t('reels.recommended')}</option>
            </select>
          </div>
        </div>
      </header>

      {error && <div className="reels-error">{error}</div>}
      {loading && reels.length === 0 && <div className="reels-loading">Loading…</div>}

      <section className="reels-feed">
        {reels.map((r) => (
          <article key={r._id} className="reel">
            <video
              ref={register(r._id)}
              data-reel-id={r._id}
              className="reel-video"
              src={r.videoUrl}
              playsInline
              loop
              muted={muted}
              preload="metadata"
            />
            <div className="reel-overlay">
              <div className="reel-info">
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <b>{r.creator?.handle || r.creator?.name}</b>
                  <span className="badge">{r.destination}</span>
                </div>
                <div style={{ fontWeight: 900, marginTop: 6 }}>{r.title}</div>
                <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                  {(r.tags || []).slice(0, 6).map((t) => `#${t}`).join(' ')}
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                  {Number(r.views || 0).toLocaleString()} views · {Number(r.likes || 0).toLocaleString()} likes
                </div>
              </div>

              <div className="reel-actions">
                <button className="reel-btn" onClick={() => like(r._id)} type="button" aria-label="Like">
                  ♥
                  <span>{Number(r.likes || 0).toLocaleString()}</span>
                </button>
                <button className="reel-btn" onClick={() => save(r._id)} type="button" aria-label="Save">
                  ⛁
                  <span>{t('reels.save')}</span>
                </button>
                <button className="reel-btn" onClick={() => share(r)} type="button" aria-label="Share">
                  ↗
                  <span>{t('reels.share')}</span>
                </button>
                <button
                  className="reel-btn"
                  onClick={() => follow(r.creator?.handle || r.creator?.name)}
                  type="button"
                  aria-label="Follow creator"
                >
                  +
                  <span>{t('reels.follow')}</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

