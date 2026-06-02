import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'
import { useTranslation } from 'react-i18next'

// Pannellum is a global-style library; we lazy-load it to keep initial bundle smaller.
async function loadPannellum() {
  const mod = await import('pannellum')
  return mod.default || mod
}

export function VirtualTourViewerPage() {
  const { t } = useTranslation()
  const { tourId } = useParams()
  const containerRef = useRef(null)
  const viewerRef = useRef(null)

  const [loading, setLoading] = useState(true)
  const [tour, setTour] = useState(null)
  const [error, setError] = useState('')
  const [areaId, setAreaId] = useState('')
  const [hotspotModal, setHotspotModal] = useState(null)

  const activeArea = useMemo(() => tour?.areas?.find((a) => a.areaId === areaId) || tour?.areas?.[0] || null, [areaId, tour])

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get(`/vx/tours/${encodeURIComponent(tourId)}`)
        if (!alive) return
        setTour(res.tour)
        setAreaId(res.tour?.areas?.[0]?.areaId || '')
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load tour')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [tourId])

  useEffect(() => {
    let disposed = false
    ;(async () => {
      if (!activeArea || !containerRef.current) return
      const pannellum = await loadPannellum()
      if (disposed) return

      // destroy previous viewer
      try {
        viewerRef.current?.destroy?.()
      } catch {
        // ignore
      }

      const viewer = pannellum.viewer(containerRef.current, {
        type: 'equirectangular',
        panorama: activeArea.panoramaUrl,
        autoLoad: true,
        showZoomCtrl: true,
        showFullscreenCtrl: true,
        compass: false,
        orientationOnByDefault: false,
        hotSpots: (activeArea.hotspots || []).map((h, idx) => ({
          id: `${activeArea.areaId}_${idx}`,
          pitch: h.pitch,
          yaw: h.yaw,
          type: 'info',
          text: h.title || h.type,
          clickHandlerFunc: () => {
            if (h.type === 'nav' && h.targetAreaId) {
              setAreaId(h.targetAreaId)
              return
            }
            if (h.type === 'cta' && h.cta?.url) {
              window.location.href = h.cta.url
              return
            }
            setHotspotModal(h)
          },
        })),
      })

      viewerRef.current = viewer
    })()

    return () => {
      disposed = true
    }
  }, [activeArea])

  return (
    <div className="vx-full">
      <div className="vx-topbar">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {tour?.title || 'Virtual Tour'}
            </div>
            <div className="muted" style={{ fontSize: 12 }}>
              {tour?.destination}
            </div>
          </div>
          <div className="row" style={{ alignItems: 'center' }}>
            <Link className="btn btn-ghost" to="/tours">
              {t('common.back')}
            </Link>
            <button
              className="btn btn-ghost"
              onClick={() => {
                try {
                  viewerRef.current?.toggleFullscreen?.()
                } catch {
                  toast.error('Fullscreen not supported')
                }
              }}
              type="button"
            >
              {t('common.fullscreen')}
            </button>
          </div>
        </div>
      </div>

      <div className="vx-body">
        <aside className="vx-side">
          <div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>
            {t('tours.areas')}
          </div>
          <div className="vx-areas">
            {(tour?.areas || []).map((a) => (
              <button
                key={a.areaId}
                type="button"
                className={`vx-area ${a.areaId === activeArea?.areaId ? 'on' : ''}`}
                onClick={() => setAreaId(a.areaId)}
              >
                <div className="vx-area-thumb" style={{ backgroundImage: `url(${a.thumbnailUrl || tour.thumbnail || ''})` }} />
                <div>
                  <div style={{ fontWeight: 900 }}>{a.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {a.hotspots?.length || 0} hotspots
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section className="vx-view">
          {loading && <div className="card">{t('common.loading')}</div>}
          {error && <div className="card"><div className="alert alert-error">{error}</div></div>}
          <div ref={containerRef} className="vx-panorama" />
        </section>
      </div>

      {hotspotModal && (
        <div className="vx-modal" role="dialog" aria-modal="true" onClick={() => setHotspotModal(null)}>
          <div className="vx-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ fontWeight: 900, fontSize: 16 }}>{hotspotModal.title || 'Info'}</div>
            <div className="muted" style={{ marginTop: 6 }}>
              {hotspotModal.text || '—'}
            </div>
            <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" type="button" onClick={() => setHotspotModal(null)}>
                Close
              </button>
              {hotspotModal.cta?.url && (
                <a className="btn" href={hotspotModal.cta.url}>
                  {hotspotModal.cta.label || 'Book'}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

