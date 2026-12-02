import { useEffect, useMemo } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { useMapMarkers } from '../hooks/useMapMarkers'
import { droneIconSVG } from '../icons/droneIcon'
import type { Drone } from '../../types'
import * as maplibregl from 'maplibre-gl'
import { useShallow } from 'zustand/react/shallow'

function getDroneScale(zoom: number): number {
  return Math.max(0.3, Math.min(2.2, Math.pow(2, (zoom - 11) * 0.65)))
}

interface Props { map: maplibregl.Map }

export function DroneLayer({ map }: Props) {
  const drones = useAppStore(useShallow(s => s.drones))

  // Stable array — only recreated when drones object actually changes
  const visibleDrones = useMemo(
    () => Object.values(drones).filter(d => d.status !== 'offline'),
    [drones]
  )

  useMapMarkers<Drone>(
    map,
    visibleDrones,
    d => [d.lon, d.lat],
    d => {
      // Use a DIV wrapper as the marker element (not the SVG itself).
      // This lets updateElement safely replace innerHTML without touching
      // the wrapper element (which holds the transform/class).
      const el = document.createElement('div')
      el.classList.add('base-drone-marker')
      el.style.transformOrigin = 'center center'
      el.style.transform = `scale(${getDroneScale(map.getZoom())})`
      el.dataset.status = d.status
      el.innerHTML = droneIconSVG(d.status)
      el.title = `Дрон ${d.id} · ${d.batteryPct}%`
      return el
    },
    (el, d) => {
      // Skip DOM write if status hasn't changed
      if (el.dataset.status === d.status) return
      el.innerHTML = droneIconSVG(d.status)
      el.dataset.status = d.status
      el.title = `Дрон ${d.id} · ${d.batteryPct}%`
    },
    [visibleDrones],
  )

  // Zoom scaling — applied to wrapper divs, never resets animation state
  useEffect(() => {
    function onZoom() {
      const scale = getDroneScale(map.getZoom())
      document.querySelectorAll<HTMLElement>('.base-drone-marker').forEach(el => {
        el.style.transform = `scale(${scale})`
      })
    }
    map.on('zoom', onZoom)
    return () => { map.off('zoom', onZoom) }
  }, [map])

  return null
}
