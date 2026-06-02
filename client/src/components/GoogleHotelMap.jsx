import { useEffect, useMemo, useState } from 'react'
import { GoogleMap, MarkerF, InfoWindowF, PolylineF, useJsApiLoader } from '@react-google-maps/api'
import toast from 'react-hot-toast'
import { api } from '../utils/api.js'

const libraries = ['places']

function decodePolyline(encoded) {
  // Google encoded polyline algorithm
  let index = 0
  const len = encoded.length
  let lat = 0
  let lng = 0
  const path = []
  while (index < len) {
    let b
    let shift = 0
    let result = 0
    do {
      b = encoded.charCodeAt(index++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    const dlat = result & 1 ? ~(result >> 1) : result >> 1
    lat += dlat

    shift = 0
    result = 0
    do {
      b = encoded.charCodeAt(index++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    const dlng = result & 1 ? ~(result >> 1) : result >> 1
    lng += dlng

    path.push({ lat: lat / 1e5, lng: lng / 1e5 })
  }
  return path
}

export function GoogleHotelMap({ hotel }) {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const { isLoaded, loadError } = useJsApiLoader({ googleMapsApiKey: key || '', libraries })

  const center = useMemo(() => {
    const lat = hotel?.coordinates?.lat
    const lng = hotel?.coordinates?.lng
    if (typeof lat === 'number' && typeof lng === 'number') return { lat, lng }
    return null
  }, [hotel])

  const [active, setActive] = useState(null)
  const [category, setCategory] = useState('tourist_attraction')
  const [places, setPlaces] = useState([])
  const [placesLoading, setPlacesLoading] = useState(false)

  const [origin, setOrigin] = useState(null)
  const [route, setRoute] = useState(null)
  const [distance, setDistance] = useState(null)
  const [mode, setMode] = useState('driving')

  useEffect(() => {
    setPlaces([])
    setRoute(null)
    setDistance(null)
  }, [hotel?._id])

  async function loadNearby(type) {
    if (!center) return
    setPlacesLoading(true)
    try {
      const res = await api.get(`/maps/nearby?lat=${center.lat}&lng=${center.lng}&type=${encodeURIComponent(type)}&radius=5000`)
      setPlaces(res.places || [])
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to load nearby places')
    } finally {
      setPlacesLoading(false)
    }
  }

  async function useMyLocation() {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      },
      () => toast.error('Could not read your location'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  async function calcDirections() {
    if (!origin || !center) return
    try {
      const [d, dir] = await Promise.all([
        api.get(
          `/maps/distance?originLat=${origin.lat}&originLng=${origin.lng}&destLat=${center.lat}&destLng=${center.lng}&mode=${mode}`,
        ),
        api.get(
          `/maps/directions?originLat=${origin.lat}&originLng=${origin.lng}&destLat=${center.lat}&destLng=${center.lng}&mode=${mode}`,
        ),
      ])
      setDistance(d)
      setRoute(dir?.overviewPolyline ? decodePolyline(dir.overviewPolyline) : null)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Directions failed')
    }
  }

  if (!key) return <div className="card">Set `VITE_GOOGLE_MAPS_API_KEY` to enable Google Maps.</div>
  if (loadError) return <div className="card">Failed to load Google Maps.</div>
  if (!isLoaded) return <div className="card">Loading map…</div>
  if (!center) return <div className="card">Hotel coordinates not available.</div>

  return (
    <div className="gmap">
      <div className="gmap-tools">
        <div className="row" style={{ alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 12 }}>
            Nearby
          </span>
          <select
            className="input"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              loadNearby(e.target.value)
            }}
          >
            <option value="tourist_attraction">Attractions</option>
            <option value="restaurant">Restaurants</option>
            <option value="airport">Airports</option>
          </select>
          <button className="btn btn-ghost" type="button" onClick={() => loadNearby(category)} disabled={placesLoading}>
            {placesLoading ? 'Loading…' : 'Load'}
          </button>
        </div>

        <div className="row" style={{ alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 12 }}>
            Route
          </span>
          <button className="btn btn-ghost" type="button" onClick={useMyLocation}>
            Use my location
          </button>
          <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="driving">Driving</option>
            <option value="walking">Walking</option>
            <option value="transit">Transit</option>
          </select>
          <button className="btn btn-ghost" type="button" onClick={calcDirections} disabled={!origin}>
            Directions
          </button>
          {distance?.distance?.text && (
            <span className="badge">
              {distance.distance.text} · {distance.duration?.text}
            </span>
          )}
        </div>
      </div>

      <div className="gmap-canvas">
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '100%' }}
          center={center}
          zoom={13}
          options={{
            mapTypeControl: false,
            fullscreenControl: false,
            streetViewControl: false,
          }}
        >
          <MarkerF position={center} onClick={() => setActive({ type: 'hotel', ...center, name: hotel.name })} />
          {origin && <MarkerF position={origin} label="You" />}
          {route && <PolylineF path={route} options={{ strokeColor: '#c9a84c', strokeOpacity: 0.9, strokeWeight: 4 }} />}

          {places.map((p) => (
            <MarkerF
              key={p.placeId}
              position={p.location}
              onClick={() => setActive({ type: 'place', ...p })}
              icon={{
                url: 'https://maps.gstatic.com/mapfiles/api-3/images/spotlight-poi2.png',
                scaledSize: new window.google.maps.Size(22, 36),
              }}
            />
          ))}

          {active && (
            <InfoWindowF position={{ lat: active.lat || active.location?.lat, lng: active.lng || active.location?.lng }} onCloseClick={() => setActive(null)}>
              <div style={{ maxWidth: 240 }}>
                <div style={{ fontWeight: 900 }}>{active.name || 'Place'}</div>
                {active.vicinity && <div className="muted" style={{ fontSize: 12 }}>{active.vicinity}</div>}
                {active.rating && <div className="muted" style={{ fontSize: 12 }}>Rating: {active.rating}</div>}
              </div>
            </InfoWindowF>
          )}
        </GoogleMap>
      </div>
    </div>
  )
}

