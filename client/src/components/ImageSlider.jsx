import { useMemo, useState } from 'react'

export function ImageSlider({ images, alt }) {
  const imgs = useMemo(() => (images || []).filter(Boolean), [images])
  const [idx, setIdx] = useState(0)
  const active = imgs[idx] || imgs[0] || ''

  function prev() {
    setIdx((i) => (i - 1 + imgs.length) % imgs.length)
  }
  function next() {
    setIdx((i) => (i + 1) % imgs.length)
  }

  if (!imgs.length) return <div className="slider" />

  return (
    <div className="slider">
      <div className="slider-main" style={{ backgroundImage: `url(${active})` }} role="img" aria-label={alt || 'Hotel image'} />
      {imgs.length > 1 && (
        <>
          <button className="slider-btn left" onClick={prev} type="button" aria-label="Previous image">
            ‹
          </button>
          <button className="slider-btn right" onClick={next} type="button" aria-label="Next image">
            ›
          </button>
        </>
      )}
      {imgs.length > 1 && (
        <div className="slider-thumbs">
          {imgs.slice(0, 6).map((u, i) => (
            <button
              key={u + i}
              type="button"
              className={`thumb ${i === idx ? 'on' : ''}`}
              onClick={() => setIdx(i)}
              style={{ backgroundImage: `url(${u})` }}
              aria-label={`Image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

