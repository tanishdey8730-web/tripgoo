export function Stars({ value, outOf = 5 }) {
  const v = Math.max(0, Math.min(outOf, Number(value || 0)))
  const full = Math.floor(v)
  const half = v - full >= 0.5
  const arr = []
  for (let i = 1; i <= outOf; i++) {
    let ch = '☆'
    if (i <= full) ch = '★'
    else if (i === full + 1 && half) ch = '⯨' // half-ish
    arr.push(ch)
  }
  return <span className="stars">{arr.join('')}</span>
}

