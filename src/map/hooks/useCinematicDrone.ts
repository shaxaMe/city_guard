import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useAppStore } from '../../store/useAppStore'

// ── Cinematic route around Mustaqillik Square, Tashkent ───────────────────────
// (Independence Square, Alisher Navoiy Park, Amir Timur Square area)
const ROUTE: [number, number][] = [
  [69.2585, 41.2958],  // west approach
  [69.2645, 41.3030],  // NW – Navoi Opera area
  [69.2748, 41.3058],  // north of Independence Park
  [69.2860, 41.3028],  // NE – Tashkent City towers
  [69.2918, 41.2988],  // east
  [69.2860, 41.2918],  // SE
  [69.2770, 41.2885],  // south – Amir Timur Square
  [69.2648, 41.2912],  // SW
  [69.2585, 41.2958],  // back to start (loop)
]

// ── Detection zones the drone "discovers" along the route ──────────────────────
interface DetZone {
  id: string; lon: number; lat: number
  type: 'crowd' | 'vehicle' | 'anomaly'
  label: string; count?: number; confidence: number
}
const DETECTIONS: DetZone[] = [
  { id: 'dz1', lon: 69.2748, lat: 41.3028, type: 'crowd',   label: 'Скопление людей',     count: 35, confidence: 92 },
  { id: 'dz2', lon: 69.2862, lat: 41.3015, type: 'vehicle', label: 'Парковочная зона',     count: 23, confidence: 88 },
  { id: 'dz3', lon: 69.2778, lat: 41.2898, type: 'crowd',   label: 'Массовое скопление',  count: 47, confidence: 95 },
  { id: 'dz4', lon: 69.2645, lat: 41.3012, type: 'anomaly', label: 'Аномальное движение',          confidence: 76 },
  { id: 'dz5', lon: 69.2638, lat: 41.2960, type: 'vehicle', label: 'Стоянка ТС',           count: 15, confidence: 83 },
  { id: 'dz6', lon: 69.2912, lat: 41.2978, type: 'crowd',   label: 'Пешеходный трафик',   count: 28, confidence: 89 },
]

const TRIGGER_RANGE = 0.007   // degrees – detection proximity threshold
const DISPLAY_MS   = 7500     // ms detection popup stays visible
const COOLDOWN_MS  = 20000    // ms before same zone can re-trigger
const STEP         = 0.00028  // degrees per tick (smooth at zoom 13-14)
const INTERVAL_MS  = 100

// ── Color / icon helpers ───────────────────────────────────────────────────────
function typeColor(t: DetZone['type']) {
  return t === 'crowd' ? '#ff8800' : t === 'vehicle' ? '#00d4ff' : '#ff3366'
}
function typeLabel(t: DetZone['type']) {
  return t === 'crowd' ? 'СКОПЛЕНИЕ' : t === 'vehicle' ? 'ТРАНСПОРТ' : 'АНОМАЛИЯ'
}
function typeIconSVG(t: DetZone['type']): string {
  if (t === 'crowd') return `<svg width="11" height="11" viewBox="0 0 14 14" fill="none">
    <circle cx="4" cy="4" r="1.5" fill="#ff8800"/>
    <path d="M2 10 Q2 7 4 7 Q6 7 6 10" stroke="#ff8800" stroke-width="1.2" fill="none"/>
    <circle cx="10" cy="4" r="1.5" fill="#ff8800"/>
    <path d="M8 10 Q8 7 10 7 Q12 7 12 10" stroke="#ff8800" stroke-width="1.2" fill="none"/>
    <circle cx="7" cy="3" r="1.3" fill="#ff8800" opacity="0.7"/>
  </svg>`
  if (t === 'vehicle') return `<svg width="11" height="11" viewBox="0 0 14 14" fill="none">
    <rect x="2" y="4" width="10" height="6" rx="1.5" stroke="#00d4ff" stroke-width="1.3"/>
    <rect x="3.5" y="5" width="7" height="3" rx="0.5" fill="#00d4ff" opacity="0.3"/>
    <circle cx="4" cy="11" r="1.2" fill="#00d4ff"/>
    <circle cx="10" cy="11" r="1.2" fill="#00d4ff"/>
  </svg>`
  return `<svg width="11" height="11" viewBox="0 0 14 14" fill="none">
    <path d="M7 1L13 11H1L7 1Z" stroke="#ff3366" stroke-width="1.2" fill="rgba(255,51,102,0.15)"/>
    <line x1="7" y1="5" x2="7" y2="8" stroke="#ff3366" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="7" cy="10" r="0.8" fill="#ff3366"/>
  </svg>`
}

function createDetectionEl(zone: DetZone): HTMLElement {
  const c = typeColor(zone.type)
  const el = document.createElement('div')
  el.style.cssText = [
    `background:rgba(5,10,22,0.93)`,
    `border:1px solid ${c}44`,
    `border-left:3px solid ${c}`,
    `border-radius:5px`,
    `padding:7px 10px`,
    `font-family:monospace`,
    `min-width:148px`,
    `pointer-events:none`,
    `white-space:nowrap`,
    `box-shadow:0 2px 12px rgba(0,0,0,0.6)`,
  ].join(';')

  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:5px;margin-bottom:4px">
      ${typeIconSVG(zone.type)}
      <span style="color:${c};font-size:9px;font-weight:700;letter-spacing:0.1em">${typeLabel(zone.type)}</span>
      <span style="color:rgba(200,220,240,0.45);font-size:8px;margin-left:auto">${zone.confidence}%</span>
    </div>
    <div style="color:rgba(200,220,240,0.72);font-size:9px;margin-bottom:4px">
      ${zone.count ? `${zone.count} ${zone.type === 'vehicle' ? 'ТС обнаружено' : 'чел. · высокая плотность'}` : zone.label}
    </div>
    <div style="height:2px;background:rgba(255,255,255,0.08);border-radius:1px;overflow:hidden">
      <div style="width:${zone.confidence}%;height:100%;background:${c}"></div>
    </div>
  `

  el.animate(
    [{ opacity: '0', transform: 'scale(0.82) translateY(6px)' },
     { opacity: '1', transform: 'scale(1) translateY(0)' }],
    { duration: 280, easing: 'ease-out', fill: 'forwards' }
  )
  return el
}

// ── Drone icon (special cinematic version) ─────────────────────────────────────
function cinematicDroneEl(): HTMLElement {
  const wrapper = document.createElement('div')
  wrapper.style.cssText = `position:relative;width:48px;height:48px;display:flex;align-items:center;justify-content:center;`

  // Two pulsing rings with staggered timing
  for (const delay of [0, 900]) {
    const ring = document.createElement('div')
    ring.style.cssText = `
      position:absolute;
      border:1.5px solid rgba(0,212,255,0.55);
      border-radius:50%;
      width:44px;height:44px;
      pointer-events:none;
    `
    ring.animate(
      [{ opacity: '0.75', transform: 'scale(0.6)' },
       { opacity: '0',    transform: 'scale(1.9)' }],
      { duration: 1800, iterations: Infinity, easing: 'ease-out', delay }
    )
    wrapper.appendChild(ring)
  }

  const svg = document.createElement('div')
  svg.innerHTML = `<svg width="38" height="38" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"
    style="display:block;filter:drop-shadow(0 0 5px #00d4ff) drop-shadow(0 0 2px #fff)">
    <line x1="19" y1="19" x2="7"  y2="7"  stroke="#00aadd" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="19" y1="19" x2="31" y2="7"  stroke="#00aadd" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="19" y1="19" x2="7"  y2="31" stroke="#00aadd" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="19" y1="19" x2="31" y2="31" stroke="#00aadd" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="7"  cy="7"  r="5" fill="#061828" stroke="#00eeff" stroke-width="1.6"/>
    <circle cx="31" cy="7"  r="5" fill="#061828" stroke="#00eeff" stroke-width="1.6"/>
    <circle cx="7"  cy="31" r="5" fill="#061828" stroke="#00eeff" stroke-width="1.6"/>
    <circle cx="31" cy="31" r="5" fill="#061828" stroke="#00eeff" stroke-width="1.6"/>
    <rect x="14.5" y="14.5" width="9" height="9" rx="2" fill="#00aadd" stroke="#00eeff" stroke-width="1.3"/>
    <circle cx="19" cy="19" r="2.2" fill="#ffffff"/>
  </svg>`
  wrapper.appendChild(svg.firstElementChild as HTMLElement)
  return wrapper
}

// ── Scanning cone geometry ─────────────────────────────────────────────────────
function conePoly(lon: number, lat: number, hdgDeg: number): [number, number][][] {
  const rangeKm   = 0.38
  const halfAngle = 32  // degrees
  const steps     = 12
  const rLat = rangeKm / 111.0
  const rLon = rangeKm / (111.0 * Math.cos(lat * Math.PI / 180))

  const pts: [number, number][] = [[lon, lat]]
  for (let i = 0; i <= steps; i++) {
    const a = ((hdgDeg - halfAngle) + (i * 2 * halfAngle / steps)) * Math.PI / 180
    pts.push([lon + rLon * Math.sin(a), lat + rLat * Math.cos(a)])
  }
  pts.push([lon, lat])
  return [pts]
}

// ── Bearing between two points ──────────────────────────────────────────────────
function bearing(from: [number, number], to: [number, number]): number {
  const dLon = (to[0] - from[0]) * Math.cos(from[1] * Math.PI / 180)
  const dLat = to[1] - from[1]
  return Math.atan2(dLon, dLat) * 180 / Math.PI
}

// ── Main hook ──────────────────────────────────────────────────────────────────
export function useCinematicDrone(map: maplibregl.Map) {
  const scenarioMode    = useAppStore(s => s.scenarioMode)
  const cinematicFollow = useAppStore(s => s.cinematicFollow)
  // Use ref so the interval closure always reads the latest value
  const followRef = useRef(cinematicFollow)
  useEffect(() => { followRef.current = cinematicFollow }, [cinematicFollow])

  useEffect(() => {
    if (!scenarioMode) return

    // State
    let lon = ROUTE[0][0], lat = ROUTE[0][1]
    let wpIdx = 1
    let hdg   = bearing(ROUTE[0], ROUTE[1])

    // Detection cooldowns
    const cooldowns = new Map<string, number>()
    const activeDetEls = new Map<string, { el: HTMLElement; rm: () => void }>()

    // ── Drone marker ────────────────────────────────────────────────────────────
    const droneEl = cinematicDroneEl()
    const droneMarker = new maplibregl.Marker({ element: droneEl, anchor: 'center' })
      .setLngLat([lon, lat])
      .addTo(map)

    // ── Cone GeoJSON source/layers ──────────────────────────────────────────────
    function setupLayers() {
      if (map.getSource('cinema-cone')) return
      map.addSource('cinema-cone', {
        type: 'geojson',
        data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: conePoly(lon, lat, hdg) } }
      })
      map.addLayer({
        id: 'cinema-cone-fill', type: 'fill', source: 'cinema-cone',
        paint: { 'fill-color': '#ff2244', 'fill-opacity': 0.18 }
      })
      map.addLayer({
        id: 'cinema-cone-line', type: 'line', source: 'cinema-cone',
        paint: { 'line-color': '#ff2244', 'line-opacity': 0.85, 'line-width': 1.6, 'line-dasharray': [5, 3] }
      })
    }
    if (map.isStyleLoaded()) setupLayers()
    map.on('style.load', setupLayers)

    // ── Zoom scaling ────────────────────────────────────────────────────────────
    // Use CSS `scale` property (separate from MapLibre's `transform`) to avoid
    // overwriting MapLibre's translate(X,Y) positioning transform
    const droneSvgEl = droneEl.querySelector('svg') as SVGElement | null
    function onZoom() {
      const scale = Math.max(0.4, Math.min(2.4, Math.pow(2, (map.getZoom() - 11) * 0.65)))
      droneEl.style.scale = String(scale)
    }
    if (droneSvgEl) (droneSvgEl as HTMLElement).style.transformOrigin = 'center center'
    onZoom()
    map.on('zoom', onZoom)

    // ── User interaction guard — pause camera follow during manual zoom/pan ─────
    let userInteracting = false
    let interactTimer = 0
    function markInteract() {
      userInteracting = true
      clearTimeout(interactTimer)
      interactTimer = window.setTimeout(() => { userInteracting = false }, 800)
    }
    map.on('mousedown',  markInteract)
    map.on('touchstart', markInteract)
    map.on('wheel',      markInteract)
    map.on('mouseup',    () => window.setTimeout(() => { userInteracting = false }, 400))
    map.on('touchend',   () => window.setTimeout(() => { userInteracting = false }, 400))

    // ── rAF-based movement — dt ensures speed is frame-rate independent ─────────
    // Speed: 0.00028 degrees per 100ms → 0.0000028 deg/ms
    const SPEED_DEG_PER_MS = STEP / INTERVAL_MS
    let lastTs = 0
    // Throttle cone update to ~15fps to avoid GeoJSON parse overhead
    let lastConeUpdate = 0
    // Throttle camera follow to ~10fps to stay smooth without fighting user
    let lastFollowUpdate = 0
    let rafId = 0

    const tick = (ts: number) => {
      const dt = lastTs === 0 ? 16 : Math.min(ts - lastTs, 100)
      lastTs = ts
      const step = SPEED_DEG_PER_MS * dt

      const target = ROUTE[wpIdx]
      const dLon = target[0] - lon
      const dLat = target[1] - lat
      const dist = Math.hypot(dLon, dLat)

      if (dist < step * 0.6) {
        wpIdx = (wpIdx + 1) % ROUTE.length
        lon = target[0]; lat = target[1]
      } else {
        const frac = step / dist
        lon += dLon * frac
        lat += dLat * frac
        hdg = bearing([lon, lat], ROUTE[wpIdx])
      }

      droneMarker.setLngLat([lon, lat])
      if (droneSvgEl) (droneSvgEl as HTMLElement).style.transform = `rotate(${hdg}deg)`

      // Cone update throttled to ~15fps
      if (ts - lastConeUpdate > 66) {
        lastConeUpdate = ts
        const src = map.getSource('cinema-cone') as (maplibregl.GeoJSONSource | undefined)
        src?.setData({
          type: 'Feature', properties: {},
          geometry: { type: 'Polygon', coordinates: conePoly(lon, lat, hdg) }
        } as GeoJSON.Feature)
      }

      // Camera follow throttled to ~10fps, skipped when user is interacting
      if (followRef.current && !userInteracting && ts - lastFollowUpdate > 100) {
        lastFollowUpdate = ts
        map.easeTo({
          center: [lon, lat],
          zoom: 14,
          pitch: 50,
          bearing: 0,
          duration: 250,
        })
      }

      // Detection zone check throttled to ~2fps
      if (ts % 500 < dt + 16) {
        const now = Date.now()
        for (const zone of DETECTIONS) {
          const d = Math.hypot(zone.lon - lon, zone.lat - lat)
          if (d < TRIGGER_RANGE) {
            const last = cooldowns.get(zone.id) ?? 0
            if (now - last > COOLDOWN_MS && !activeDetEls.has(zone.id)) {
              cooldowns.set(zone.id, now)
              const el = createDetectionEl(zone)
              el.style.position = 'fixed'
              el.style.zIndex = '45'
              el.style.pointerEvents = 'none'
              document.body.appendChild(el)

              function updatePos() {
                const pt = map.project([zone.lon, zone.lat])
                el.style.left = `${pt.x + 10}px`
                el.style.top = `${Math.max(70, pt.y + 10)}px`
              }
              updatePos()
              map.on('move', updatePos)
              map.on('zoom', updatePos)

              const rm = () => { map.off('move', updatePos); map.off('zoom', updatePos) }
              activeDetEls.set(zone.id, { el, rm })

              setTimeout(() => {
                el.animate(
                  [{ opacity: '1', transform: 'scale(1)' },
                   { opacity: '0', transform: 'scale(0.85)' }],
                  { duration: 300, fill: 'forwards' }
                ).onfinish = () => {
                  el.remove()
                  rm()
                  activeDetEls.delete(zone.id)
                }
              }, DISPLAY_MS)
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(interactTimer)
      map.off('style.load', setupLayers)
      map.off('zoom',       onZoom)
      map.off('mousedown',  markInteract)
      map.off('touchstart', markInteract)
      map.off('wheel',      markInteract)
      droneMarker.remove()
      for (const { el, rm } of activeDetEls.values()) { el.remove(); rm() }
      activeDetEls.clear()
      if (map.getLayer('cinema-cone-fill')) map.removeLayer('cinema-cone-fill')
      if (map.getLayer('cinema-cone-line')) map.removeLayer('cinema-cone-line')
      if (map.getSource('cinema-cone'))    map.removeSource('cinema-cone')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, scenarioMode])

  // When follow is turned off reset to free-cam pitch
  useEffect(() => {
    if (!cinematicFollow && scenarioMode) {
      map.easeTo({ pitch: 45, bearing: 0, duration: 800 })
    }
  }, [map, cinematicFollow, scenarioMode])
}
