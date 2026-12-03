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
const STEP         = 0.00012  // degrees per tick — slowed for readability
const INTERVAL_MS  = 100

// VIP scenario — tight circular orbit over the designated secure perimeter
// Center matches scenario_vip overlayLon / overlayLat in scenarios.ts
const VIP_CENTER: [number, number] = [69.240, 41.299]
const VIP_ORBIT_RADIUS   = 0.0040        // ~440 m radius
const VIP_ANGULAR_SPEED  = (2 * Math.PI) / 22000  // one full orbit per 22 s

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
function cinematicDroneEl(): { el: HTMLElement; scanRing: HTMLElement } {
  const wrapper = document.createElement('div')
  wrapper.style.cssText = `position:fixed;width:48px;height:48px;pointer-events:none;z-index:50;`

  const inner = document.createElement('div')
  inner.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform-origin:center center;`
  wrapper.appendChild(inner)

  // Two pulsing rings with staggered timing
  for (const delay of [0, 900]) {
    const ring = document.createElement('div')
    ring.style.cssText = `
      position:absolute;
      border:1.5px solid rgba(0,212,255,0.55);
      border-radius:50%;
      width:44px;height:44px;
      top:2px;left:2px;
      pointer-events:none;
    `
    ring.animate(
      [{ opacity: '0.75', transform: 'scale(0.6)' },
       { opacity: '0',    transform: 'scale(1.9)' }],
      { duration: 1800, iterations: Infinity, easing: 'ease-out', delay }
    )
    inner.appendChild(ring)
  }

  // ── VIP scan ring — hidden by default, shown in scenario_vip ─────────────────
  // Container sized 72px, centered over the 48px inner (offset -12px each side)
  const scanRing = document.createElement('div')
  scanRing.style.cssText = `position:absolute;width:72px;height:72px;top:-12px;left:-12px;pointer-events:none;display:none;`

  // Static dashed shield circle
  const shieldCircle = document.createElement('div')
  shieldCircle.style.cssText = `position:absolute;inset:0;border-radius:50%;border:1.5px dashed rgba(0,180,255,0.35);`
  scanRing.appendChild(shieldCircle)

  // Rotating bright arc — creates the "scanning" sweep effect
  const scanArc = document.createElement('div')
  scanArc.style.cssText = `
    position:absolute;inset:0;border-radius:50%;
    border:2px solid transparent;
    border-top-color:rgba(0,220,255,0.95);
    border-right-color:rgba(0,200,255,0.45);
  `
  scanArc.animate(
    [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
    { duration: 2800, iterations: Infinity, easing: 'linear' }
  )
  scanRing.appendChild(scanArc)

  // Bright dot at the arc's leading edge
  const dot = document.createElement('div')
  dot.style.cssText = `
    position:absolute;
    width:6px;height:6px;
    background:#00ddff;border-radius:50%;
    top:-3px;left:calc(50% - 3px);
    box-shadow:0 0 8px #00aaff,0 0 16px rgba(0,170,255,0.6);
  `
  scanArc.appendChild(dot)
  scanRing.appendChild(scanArc)

  inner.appendChild(scanRing)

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
  inner.appendChild(svg.firstElementChild as HTMLElement)
  return { el: wrapper, scanRing }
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
  const scenarioMode      = useAppStore(s => s.scenarioMode)
  const cinematicFollow   = useAppStore(s => s.cinematicFollow)
  const currentScenarioId = useAppStore(s => s.currentScenarioId)
  // Refs so rAF closures always read the latest values without re-creating the effect
  const followRef     = useRef(cinematicFollow)
  const scenarioIdRef = useRef(currentScenarioId)
  const scanRingRef   = useRef<HTMLElement | null>(null)
  useEffect(() => { followRef.current     = cinematicFollow   }, [cinematicFollow])
  useEffect(() => { scenarioIdRef.current = currentScenarioId }, [currentScenarioId])

  useEffect(() => {
    if (!scenarioMode) return

    // State — normal route
    let lon = ROUTE[0][0], lat = ROUTE[0][1]
    let wpIdx = 1
    let hdg   = bearing(ROUTE[0], ROUTE[1])
    // State — VIP circular orbit
    let vipAngle = 0

    // Detection cooldowns
    const cooldowns = new Map<string, number>()
    const activeDetEls = new Map<string, { el: HTMLElement; rm: () => void }>()

    // ── Drone overlay — position:fixed + map.project() avoids MapLibre transform issues ──
    const { el: droneEl, scanRing } = cinematicDroneEl()
    scanRingRef.current = scanRing
    document.body.appendChild(droneEl)

    function updateDronePos() {
      const pt = map.project([lon, lat])
      droneEl.style.left = `${pt.x - 24}px`
      droneEl.style.top  = `${pt.y - 24}px`
    }
    updateDronePos()
    map.on('move', updateDronePos)

    // ── Cone GeoJSON source/layers ──────────────────────────────────────────────
    function setupLayers() {
      // Scan cone
      if (!map.getSource('cinema-cone')) {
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

      // VIP orbit path — blue ring exactly matching the drone's circular route
      if (!map.getSource('vip-orbit')) {
        const rLon = VIP_ORBIT_RADIUS / Math.cos(VIP_CENTER[1] * Math.PI / 180)
        const pts: [number, number][] = Array.from({ length: 65 }, (_, i) => {
          const a = (i / 64) * 2 * Math.PI
          return [VIP_CENTER[0] + rLon * Math.cos(a), VIP_CENTER[1] + VIP_ORBIT_RADIUS * Math.sin(a)]
        })
        const vis = scenarioIdRef.current === 'scenario_vip' ? 'visible' : 'none'
        map.addSource('vip-orbit', {
          type: 'geojson',
          data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [pts] } }
        })
        map.addLayer({
          id: 'vip-orbit-fill', type: 'fill', source: 'vip-orbit',
          layout: { visibility: vis },
          paint: { 'fill-color': '#0088ff', 'fill-opacity': 0.07 }
        })
        map.addLayer({
          id: 'vip-orbit-line', type: 'line', source: 'vip-orbit',
          layout: { visibility: vis },
          paint: { 'line-color': '#00aaff', 'line-opacity': 0.8, 'line-width': 1.8, 'line-dasharray': [8, 4] }
        })
      }
    }
    if (map.isStyleLoaded()) setupLayers()
    map.on('style.load', setupLayers)

    // ── Zoom scaling — applied to inner div only ──────────────────────────────────
    const droneInnerEl = droneEl.querySelector('div') as HTMLElement | null
    const droneSvgEl = droneEl.querySelector('svg') as SVGElement | null
    function onZoom() {
      const scale = Math.max(0.25, Math.min(1.2, Math.pow(2, (map.getZoom() - 11) * 0.65)))
      if (droneInnerEl) droneInnerEl.style.transform = `scale(${scale})`
    }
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

      if (scenarioIdRef.current === 'scenario_vip') {
        // Circular orbit over the VIP secure perimeter
        vipAngle += VIP_ANGULAR_SPEED * dt
        const rLat = VIP_ORBIT_RADIUS
        const rLon = VIP_ORBIT_RADIUS / Math.cos(VIP_CENTER[1] * Math.PI / 180)
        lon = VIP_CENTER[0] + rLon * Math.cos(vipAngle)
        lat = VIP_CENTER[1] + rLat * Math.sin(vipAngle)
        // Tangent heading: bearing toward the next point on the circle
        const nLon = VIP_CENTER[0] + rLon * Math.cos(vipAngle + 0.08)
        const nLat = VIP_CENTER[1] + rLat * Math.sin(vipAngle + 0.08)
        hdg = bearing([lon, lat], [nLon, nLat])
      } else {
        // Normal waypoint patrol along the full city route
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
      }

      updateDronePos()
      if (droneSvgEl) (droneSvgEl as SVGElement & { style: CSSStyleDeclaration }).style.transform = `rotate(${hdg}deg)`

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
      map.off('move',       updateDronePos)
      map.off('mousedown',  markInteract)
      map.off('touchstart', markInteract)
      map.off('wheel',      markInteract)
      droneEl.remove()
      scanRingRef.current = null
      for (const { el, rm } of activeDetEls.values()) { el.remove(); rm() }
      activeDetEls.clear()
      if (map.getLayer('cinema-cone-fill')) map.removeLayer('cinema-cone-fill')
      if (map.getLayer('cinema-cone-line')) map.removeLayer('cinema-cone-line')
      if (map.getSource('cinema-cone'))    map.removeSource('cinema-cone')
      if (map.getLayer('vip-orbit-fill'))  map.removeLayer('vip-orbit-fill')
      if (map.getLayer('vip-orbit-line'))  map.removeLayer('vip-orbit-line')
      if (map.getSource('vip-orbit'))      map.removeSource('vip-orbit')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, scenarioMode])

  // Show blue scan ring + orbit path ring only during scenario_vip
  useEffect(() => {
    if (scanRingRef.current) {
      scanRingRef.current.style.display = currentScenarioId === 'scenario_vip' ? 'block' : 'none'
    }
    const vis = currentScenarioId === 'scenario_vip' ? 'visible' : 'none'
    if (map.getLayer('vip-orbit-fill')) map.setLayoutProperty('vip-orbit-fill', 'visibility', vis)
    if (map.getLayer('vip-orbit-line')) map.setLayoutProperty('vip-orbit-line', 'visibility', vis)
  }, [currentScenarioId, map])

  // When follow is turned off reset to free-cam pitch
  useEffect(() => {
    if (!cinematicFollow && scenarioMode) {
      map.easeTo({ pitch: 45, bearing: 0, duration: 800 })
    }
  }, [map, cinematicFollow, scenarioMode])
}
