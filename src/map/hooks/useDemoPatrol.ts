import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useAppStore } from '../../store/useAppStore'
import { droneIconSVG } from '../icons/droneIcon'
import type { DroneStatus } from '../../types'

// Tashkent 6×4 grid patrol zones
const LON_START = 69.188
const LAT_START = 41.238
const LON_STEP  = 0.031
const LAT_STEP  = 0.030
const COLS = 6
const ROWS = 4

type Pt = [number, number]

interface PatrolAgent {
  id: string
  waypoints: Pt[]
  wpIdx: number
  lon: number
  lat: number
  heading: number
  status: DroneStatus
  marker: maplibregl.Marker | null
}

function zoneStatus(idx: number): DroneStatus {
  if (idx === 3 || idx === 14 || idx === 20) return 'responding'
  if (idx === 7 || idx === 17) return 'returning'
  return 'patrolling'
}

function makeWaypoints(cLon: number, cLat: number, idx: number): Pt[] {
  const hw = 0.012 + (idx % 3) * 0.003
  const hh = 0.009 + (idx % 2) * 0.004
  if (idx % 2 === 0) {
    return [
      [cLon - hw, cLat - hh],
      [cLon + hw, cLat - hh],
      [cLon + hw, cLat + hh],
      [cLon - hw, cLat + hh],
    ]
  }
  return [
    [cLon - hw, cLat + hh],
    [cLon + hw, cLat + hh],
    [cLon + hw, cLat - hh],
    [cLon - hw, cLat - hh],
  ]
}

function getDroneScale(zoom: number): number {
  return Math.max(0.2, Math.min(0.9, Math.pow(2, (zoom - 11) * 0.65)))
}

// Speed in degrees per millisecond (was 0.0011 / 120ms)
const SPEED_DEG_PER_MS = 0.0011 / 840

export function useDemoPatrol(map: maplibregl.Map) {
  const scenarioMode = useAppStore((s) => s.scenarioMode)

  useEffect(() => {
    if (!scenarioMode) return

    let currentScale = getDroneScale(map.getZoom())

    // Create all agents
    const agents: PatrolAgent[] = []
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c
        const cLon = LON_START + c * LON_STEP
        const cLat = LAT_START + r * LAT_STEP
        const wps = makeWaypoints(cLon, cLat, idx)
        const startWp = idx % wps.length

        const nextWp = wps[(startWp + 1) % wps.length]
        const initHdg = Math.atan2(nextWp[0] - wps[startWp][0], nextWp[1] - wps[startWp][1]) * 180 / Math.PI

        const agent: PatrolAgent = {
          id: `demo-patrol-${idx}`,
          waypoints: wps,
          wpIdx: startWp,
          lon: wps[startWp][0],
          lat: wps[startWp][1],
          heading: initHdg,
          status: zoneStatus(idx),
          marker: null,
        }

        // Wrapper div — MapLibre controls `transform` for positioning — do NOT scale this
        const el = document.createElement('div')
        el.classList.add('demo-patrol-drone')
        el.style.cssText = 'position:relative;width:26px;height:26px;'
        // Inner element for zoom scaling — isolated from MapLibre's positioning transform
        const inner = document.createElement('div')
        inner.style.cssText = `position:absolute;inset:0;transform-origin:center center;transform:scale(${currentScale});`
        inner.innerHTML = droneIconSVG(agent.status)
        const svgEl = inner.querySelector('svg') as SVGElement | null
        if (svgEl) {
          svgEl.style.transformOrigin = 'center center'
          svgEl.style.transform = `rotate(${initHdg}deg)`
        }
        el.appendChild(inner)

        agent.marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([agent.lon, agent.lat])
          .addTo(map)
        agents.push(agent)
      }
    }

    // rAF-based movement — dt ensures speed is frame-rate independent
    let lastTs = 0
    let rafId = 0

    const tick = (ts: number) => {
      const dt = lastTs === 0 ? 16 : Math.min(ts - lastTs, 100) // cap spike at 100ms
      lastTs = ts
      const step = SPEED_DEG_PER_MS * dt

      for (const agent of agents) {
        const target = agent.waypoints[agent.wpIdx]
        const dLon = target[0] - agent.lon
        const dLat = target[1] - agent.lat
        const dist = Math.hypot(dLon, dLat)

        if (dist < step * 0.6) {
          agent.wpIdx = (agent.wpIdx + 1) % agent.waypoints.length
          agent.lon = target[0]
          agent.lat = target[1]
        } else {
          const frac = step / dist
          agent.lon += dLon * frac
          agent.lat += dLat * frac
          agent.heading = Math.atan2(dLon, dLat) * 180 / Math.PI
        }
        agent.marker?.setLngLat([agent.lon, agent.lat])
        const svg = agent.marker?.getElement().querySelector('svg')
        if (svg) svg.style.transform = `rotate(${agent.heading}deg)`
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    // Zoom scaling — applied to inner div, not wrapper (wrapper is owned by MapLibre)
    function onZoom() {
      currentScale = getDroneScale(map.getZoom())
      for (const agent of agents) {
        if (agent.marker) {
          const inner = agent.marker.getElement().querySelector('div') as HTMLElement | null
          if (inner) inner.style.transform = `scale(${currentScale})`
        }
      }
    }
    map.on('zoom', onZoom)

    return () => {
      cancelAnimationFrame(rafId)
      map.off('zoom', onZoom)
      for (const agent of agents) {
        agent.marker?.remove()
        agent.marker = null
      }
    }
  }, [map, scenarioMode])
}
