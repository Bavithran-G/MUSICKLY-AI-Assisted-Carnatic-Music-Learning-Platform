import { useEffect, useMemo, useRef } from 'react'

const O = 'stroke="#121212" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"'

const face = (cx, cy, s = 1) =>
  `<ellipse cx="${cx - 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="#121212"/><ellipse cx="${cx + 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="#121212"/><path d="M${cx - 12 * s} ${cy + 6 * s} Q${cx} ${cy + 17 * s} ${cx + 12 * s} ${cy + 6 * s}" fill="none" ${O}/>`

const art = {
  lollipop: `<rect x="46.5" y="52" width="7" height="40" rx="3.5" fill="#fff" ${O}/><circle cx="50" cy="36" r="27" fill="#ff4fa3" ${O}/><path d="M50 36c0-3 4-4 6-2 3 3 1 9-4 10-7 1-12-5-10-12 2-8 12-11 19-6 8 6 8 18 0 24-9 6-23 3-26-8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`,
  banana: `<path d="M26 22C14 56 38 84 80 78c6-1 6-8 0-9-28 1-44-19-42-45z" fill="#ffd84a" ${O}/><path d="M28 36c0 18 12 32 34 37" fill="none" stroke="#e8a92a" stroke-width="3" stroke-linecap="round"/><path d="M27 23l-3-10 11-1 3 11z" fill="#7a5222" ${O}/><path d="M78 70l6 2" ${O}/>`,
  mushroom: `<path d="M38 56l-3 26c0 7 30 7 30 0l-3-26z" fill="#fff3dc" ${O}/><path d="M12 54c0-34 76-34 76 0 0 5-76 5-76 0z" fill="#ff2d3d" ${O}/><circle cx="32" cy="38" r="6" fill="#fff"/><circle cx="54" cy="30" r="5" fill="#fff"/><circle cx="70" cy="44" r="5.5" fill="#fff"/><circle cx="45" cy="47" r="3.5" fill="#fff"/><ellipse cx="45" cy="68" rx="2" ry="3" fill="#121212"/><ellipse cx="55" cy="68" rx="2" ry="3" fill="#121212"/>`,
  smiley: `<circle cx="50" cy="50" r="38" fill="#ffd400" ${O}/>${face(50, 50, 1.25)}`,
  wink: `<circle cx="50" cy="50" r="38" fill="#3c6bff" ${O}/><path d="M32 44q6-6 12 0" fill="none" ${O}/><ellipse cx="62" cy="44" rx="4" ry="5.6" fill="#121212"/><path d="M34 60q16 16 32 0" fill="#fff" ${O}/>`,
  heart: `<path d="M50 86C20 66 9 47 17 30c8-15 26-14 33 1 7-15 25-16 33-1 8 17-3 36-33 56z" fill="#ff2d55" ${O}/><path d="M28 32c4-5 10-5 13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  bolt: `<path d="M59 8L23 56h22l-8 36 40-52H55l10-32z" fill="#ffe14d" ${O}/>`,
  lips: `<path d="M10 50c12-22 28-22 40-12 12-10 28-10 40 12-12 26-68 26-80 0z" fill="#ff2d3d" ${O}/><path d="M22 50c14-5 42-5 56 0-10 12-46 12-56 0z" fill="#4a0b18"/><path d="M30 49h40v4c-13 2-27 2-40 0z" fill="#fff"/><path d="M42 55c4 14 18 14 20 0" fill="#ff8fb3" ${O}/>`,
  glasses: `<path d="M6 40h88v18c0 8-4 11-11 11H63c-5 0-7-4-9-8l-4-7-4 7c-2 4-4 8-9 8H17c-7 0-11-3-11-11z" fill="#fff" ${O}/><rect x="13" y="45" width="30" height="17" rx="4" fill="#ff2d3d"/><rect x="57" y="45" width="30" height="17" rx="4" fill="#2f6bff"/>`,
  pill: `<g transform="rotate(-38 50 50)"><path d="M50 35H33a15 15 0 0 0 0 30h17z" fill="#3c6bff"/><path d="M50 35h17a15 15 0 0 1 0 30H50z" fill="#ff2d3d"/><rect x="18" y="35" width="64" height="30" rx="15" fill="none" ${O}/><path d="M50 35v30" ${O}/><path d="M28 43h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  eightball: `<circle cx="50" cy="50" r="38" fill="#161616" ${O}/><circle cx="57" cy="41" r="15" fill="#fff"/><circle cx="57" cy="36" r="4" fill="none" stroke="#161616" stroke-width="2.8"/><circle cx="57" cy="45" r="5" fill="none" stroke="#161616" stroke-width="2.8"/><path d="M26 34c3-6 8-10 14-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`,
  daisy: `${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<ellipse cx="50" cy="24" rx="11" ry="18" transform="rotate(${r} 50 50)" fill="#fff" ${O}/>`).join('')}<circle cx="50" cy="50" r="17" fill="#ffd400" ${O}/>${face(50, 50, 0.62)}`,
  star: `<path d="M50 8l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#ff7ad9" ${O}/>${face(50, 50, 0.7)}`,
  icepop: `<rect x="44" y="62" width="12" height="30" rx="5" fill="#f2c27b" ${O}/><path d="M28 24a14 14 0 0 1 14-14h16a14 14 0 0 1 14 14v42H28z" fill="#ff3b5c" ${O}/><path d="M37 24v32M50 20v34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  cherry: `<path d="M50 14c-8 18-20 30-26 48M50 14c4 20 12 34 24 46" fill="none" stroke="#2c8a3a" stroke-width="3.5" stroke-linecap="round"/><path d="M50 14c10-6 22-4 28 4-10 6-20 4-28-4z" fill="#3fd06a" ${O}/><circle cx="26" cy="68" r="17" fill="#e8132f" ${O}/><circle cx="72" cy="66" r="17" fill="#e8132f" ${O}/><circle cx="20" cy="62" r="4" fill="#fff" opacity=".8"/><circle cx="66" cy="60" r="4" fill="#fff" opacity=".8"/>`,
  eyes: `<ellipse cx="32" cy="50" rx="19" ry="25" fill="#fff" ${O}/><ellipse cx="68" cy="50" rx="19" ry="25" fill="#fff" ${O}/><circle cx="39" cy="55" r="9" fill="#121212"/><circle cx="75" cy="55" r="9" fill="#121212"/><circle cx="42" cy="52" r="2.6" fill="#fff"/><circle cx="78" cy="52" r="2.6" fill="#fff"/>`,
  bomb: `<path d="M62 28c6-12 16-14 22-8" fill="none" stroke="#8a6a3a" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="58" r="30" fill="#232323" ${O}/><rect x="52" y="24" width="16" height="12" rx="3" transform="rotate(35 60 30)" fill="#5a5a5a" ${O}/><path d="M86 8l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd400" ${O}/><path d="M30 46c3-6 8-9 13-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
  planet: `<circle cx="50" cy="50" r="26" fill="#a35bff" ${O}/><path d="M12 62c-6-8 18-22 40-28s46-6 48 4c1 6-9 13-24 19" fill="none" stroke="#121212" stroke-width="10" stroke-linecap="round"/><path d="M12 62c-6-8 18-22 40-28s46-6 48 4c1 6-9 13-24 19" fill="none" stroke="#ff9d2e" stroke-width="5" stroke-linecap="round"/><path d="M76 57c-14 6-40 12-56 9" fill="none" stroke="#121212" stroke-width="10" stroke-linecap="round"/><path d="M76 57c-14 6-40 12-56 9" fill="none" stroke="#ff9d2e" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="40" r="4" fill="#fff" opacity=".7"/>`,
  donut: `<circle cx="50" cy="50" r="38" fill="#d99a5b" ${O}/><path d="M16 46c4-20 20-30 34-30 20 0 34 14 34 32-4 6-8 2-12 6s-8 8-14 4-10-2-14 0-10 4-14 0-8-6-14-12z" fill="#ff6fb5" ${O}/><circle cx="50" cy="50" r="11" fill="#d99a5b" ${O}/><path d="M30 30l5 3M64 26l-2 6M72 44l6-2M38 62l-5 3M26 46l6-1M56 66l2 6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M44 24l4 2M76 56l-4 3" stroke="#3fd0ff" stroke-width="3.5" stroke-linecap="round"/>`,
  rainbow: `<path d="M11.5 74a38.5 38.5 0 0 1 77 0" fill="none" stroke="#ff2d3d" stroke-width="7"/><path d="M18.5 74a31.5 31.5 0 0 1 63 0" fill="none" stroke="#ff9d2e" stroke-width="7"/><path d="M25.5 74a24.5 24.5 0 0 1 49 0" fill="none" stroke="#ffd400" stroke-width="7"/><path d="M32.5 74a17.5 17.5 0 0 1 35 0" fill="none" stroke="#2fd27a" stroke-width="7"/><path d="M8 74A42 42 0 0 1 92 74H64A14 14 0 0 0 36 74Z" fill="none" ${O}/><path d="M4 78c0-8 8-12 14-8 2-6 12-6 14 2 6 0 8 8 2 10H8c-3 0-4-2-4-4zM62 78c0-8 8-12 14-8 2-6 12-6 14 2 6 0 8 8 2 10H66c-3 0-4-2-4-4z" fill="#fff" ${O}/>`,
  sparkle: `<path d="M50 6c4 26 18 40 44 44-26 4-40 18-44 44-4-26-18-40-44-44 26-4 40-18 44-44z" fill="#3fd0ff" ${O}/><path d="M50 30c2 10 8 16 18 18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  ghost: `<path d="M22 86V44c0-18 12-30 28-30s28 12 28 30v42l-9-7-9 7-10-7-10 7-9-7z" fill="#e9e2ff" ${O}/><ellipse cx="40" cy="46" rx="5" ry="7" fill="#121212"/><ellipse cx="60" cy="46" rx="5" ry="7" fill="#121212"/><ellipse cx="50" cy="62" rx="5" ry="6" fill="#121212"/>`,
}

const stickerNames = Object.keys(art)

function sticker(name, lift = 1) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="248" height="248"><defs><filter id="cut" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="5.5" result="edge"/><feFlood flood-color="#ffffff"/><feComposite in2="edge" operator="in" result="border"/><feGaussianBlur in="edge" stdDeviation="${3.5 * lift}"/><feOffset dy="${4 * lift}" result="blur"/><feFlood flood-color="#000000" flood-opacity="${0.45 * lift}"/><feComposite in2="blur" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)">${art[name]}</g></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const STEP = 1 / 120
const BODY = 0.34
const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

export function StickerPile({
  stickers,
  count = 28,
  limit = 40,
  size = 1,
  gravity = 1,
  bounce = 0.3,
  onSettled,
}) {
  const host = useRef(null)
  const layer = useRef(null)
  const settings = useRef({ limit, size, gravity, bounce })
  const onSettledRef = useRef(onSettled)

  useEffect(() => {
    settings.current = { limit, size, gravity, bounce }
    onSettledRef.current = onSettled
  })

  const faces = useMemo(
    () => stickers ?? stickerNames.map((name) => sticker(name, 0.6)),
    [stickers]
  )

  useEffect(() => {
    const el = host.current
    const root = layer.current
    if (!el || !root) return

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const bodies = []
    let w = el.clientWidth
    let h = el.clientHeight
    const unit = () =>
      (w < 640 ? clamp(w * 0.24, 70, 150) : clamp(Math.min(w, h) * 0.18, 84, 190)) *
      settings.current.size

    let deck = []
    const draw = () => {
      if (!deck.length) deck = faces.map((_, i) => i).sort(() => Math.random() - 0.5)
      return deck.pop()
    }

    const add = (x, y, vx, vy, born) => {
      const img = document.createElement('img')
      img.src = faces[draw()]
      img.alt = ''
      img.draggable = false
      img.style.position = 'absolute'
      img.style.top = '0'
      img.style.left = '0'
      img.style.willChange = 'transform'
      img.style.userSelect = 'none'
      img.style.opacity = '0'
      root.append(img)
      const k = 0.85 + Math.random() * 0.3
      const b = {
        el: img,
        x,
        y,
        vx,
        vy,
        a: (Math.random() - 0.5) * Math.PI,
        w: (Math.random() - 0.5) * 8,
        r: unit() * BODY * k,
        k,
        born,
        gone: -1,
      }
      bodies.push(b)
      const live = bodies.filter((o) => o.gone < 0)
      const cap = w < 640 ? Math.min(settings.current.limit, 22) : settings.current.limit
      live.slice(0, Math.max(0, live.length - cap)).forEach((o) => {
        o.gone = born
      })
      return b
    }

    const hand = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0, in: false }
    const onMove = (e) => {
      const b = el.getBoundingClientRect()
      const x = e.clientX - b.left
      const y = e.clientY - b.top
      const now = performance.now()
      const dt = Math.max(4, now - hand.t) / 1000
      if (hand.in) {
        hand.vx += ((x - hand.x) / dt - hand.vx) * 0.5
        hand.vy += ((y - hand.y) / dt - hand.vy) * 0.5
      }
      hand.x = x
      hand.y = y
      hand.t = now
      hand.in = e.pointerType !== 'touch'
    }
    const onLeave = () => {
      hand.in = false
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)

    const resolve = (A, B, nx, ny, d, bv = [0, 0]) => {
      const mA = 1 / (A.r * A.r)
      const mB = B ? 1 / (B.r * B.r) : 0
      const iA = (mA * 2) / (A.r * A.r)
      const iB = B ? (mB * 2) / (B.r * B.r) : 0
      const push = (d * 0.8) / (mA + mB)
      A.x -= nx * push * mA
      A.y -= ny * push * mA
      if (B) {
        B.x += nx * push * mB
        B.y += ny * push * mB
      }
      const rAx = nx * A.r
      const rAy = ny * A.r
      const rBx = B ? -nx * B.r : 0
      const rBy = B ? -ny * B.r : 0
      const vAx = A.vx - A.w * rAy
      const vAy = A.vy + A.w * rAx
      const vBx = (B ? B.vx - B.w * rBy : 0) + bv[0]
      const vBy = (B ? B.vy + B.w * rBx : 0) + bv[1]
      const rvx = vBx - vAx
      const rvy = vBy - vAy
      const vn = rvx * nx + rvy * ny
      if (vn >= 0) return
      const e = Math.abs(vn) < 60 ? 0 : settings.current.bounce
      const jn = (-(1 + e) * vn) / (mA + mB)
      A.vx -= jn * nx * mA
      A.vy -= jn * ny * mA
      if (B) {
        B.vx += jn * nx * mB
        B.vy += jn * ny * mB
      }
      const tx = -ny
      const ty = nx
      const vt = rvx * tx + rvy * ty
      const rAt = A.r
      const rBt = B ? B.r : 0
      let jt = -vt / (mA + mB + rAt * rAt * iA + rBt * rBt * iB)
      jt = clamp(jt, -jn * 0.35, jn * 0.35)
      A.vx -= jt * tx * mA
      A.vy -= jt * ty * mA
      A.w -= (rAx * jt * ty - rAy * jt * tx) * iA
      if (B) {
        B.vx += jt * tx * mB
        B.vy += jt * ty * mB
        B.w += (rBx * jt * ty - rBy * jt * tx) * iB
      }
    }

    const step = (dt) => {
      const g = 2600 * settings.current.gravity
      for (const b of bodies) {
        if (b.gone >= 0) continue
        b.vy += g * dt
        b.vx *= 0.9995
        b.w *= 0.998
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.a += b.w * dt
      }
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          const A = bodies[i]
          if (A.gone >= 0) continue
          for (let j = i + 1; j < bodies.length; j++) {
            const B = bodies[j]
            if (B.gone >= 0) continue
            const dx = B.x - A.x
            const dy = B.y - A.y
            const rr = A.r + B.r
            if (dx * dx + dy * dy >= rr * rr) continue
            const dist = Math.hypot(dx, dy) || 0.01
            resolve(A, B, dx / dist, dy / dist, rr - dist)
          }
          if (A.y + A.r > h) resolve(A, null, 0, 1, A.y + A.r - h)
          if (A.x - A.r < 0) resolve(A, null, -1, 0, A.r - A.x)
          if (A.x + A.r > w) resolve(A, null, 1, 0, A.x + A.r - w)
          if (hand.in && !reduced) {
            const hr = A.r * 0.55
            const dx = hand.x - A.x
            const dy = hand.y - A.y
            const dist = Math.hypot(dx, dy)
            if (dist < A.r + hr && dist > 0.01) {
              resolve(A, null, dx / dist, dy / dist, A.r + hr - dist, [
                clamp(hand.vx, -2500, 2500),
                clamp(hand.vy, -2500, 2500),
              ])
            }
          }
        }
      }
    }

    const render = (now) => {
      const S = unit()
      for (let i = bodies.length - 1; i >= 0; i--) {
        const b = bodies[i]
        const target = S * BODY * b.k
        b.r += (target - b.r) * 0.2
        const alpha = now >= b.born ? 1 : 0
        const pxSize = (b.r / BODY) | 0
        b.el.style.width = `${pxSize}px`
        b.el.style.opacity = `${alpha}`
        b.el.style.transform = `translate3d(${(b.x - pxSize / 2).toFixed(1)}px, ${(b.y - pxSize / 2).toFixed(1)}px, 0) rotate(${b.a.toFixed(3)}rad)`
      }
    }

    const nowInit = performance.now()
    const S = unit()
    const rain = w < 640 ? Math.round(count * 0.55) : count
    for (let i = 0; i < rain; i++) {
      add(
        S * 0.5 + rand(i) * Math.max(100, w - S),
        -S * (0.6 + rand(i + 30) * 1.2) - i * S * 0.25,
        (rand(i + 60) - 0.5) * 300,
        200,
        nowInit
      )
    }
    if (reduced) {
      for (let i = 0; i < 900; i++) step(STEP)
      render(nowInit)
      onSettledRef.current?.()
    }

    let frame = 0
    let then = performance.now()
    let spare = 0
    let settledFrames = 0
    let didSettle = false
    const tick = (now) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - then) / 1000) * 0.45
      then = now
      w = el.clientWidth
      h = el.clientHeight
      spare += dt
      while (spare >= STEP) {
        step(STEP)
        spare -= STEP
      }
      render(now)

      if (!didSettle && now - nowInit > 700 && bodies.length > 0) {
        const allSettled = bodies.every(
          (b) => b.gone >= 0 || (b.y + b.r > h * 0.2 && Math.hypot(b.vx, b.vy) < 42)
        )
        if (allSettled) {
          settledFrames += 1
          if (settledFrames >= 6) {
            didSettle = true
            onSettledRef.current?.()
          }
        } else {
          settledFrames = 0
        }
      }
    }
    if (!reduced) frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      bodies.forEach((b) => b.el.remove())
    }
  }, [faces, count])

  return (
    <div
      ref={host}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
        background: '#ffffff',
      }}
    >
      <div
        ref={layer}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}

export default StickerPile
