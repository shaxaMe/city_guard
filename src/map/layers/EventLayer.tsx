import { useAppStore } from '../../store/useAppStore'
import { useMapMarkers } from '../hooks/useMapMarkers'
import { eventIconSVG } from '../icons/eventIcon'
import type { AIEvent } from '../../types'
import * as maplibregl from 'maplibre-gl'
import { useShallow } from 'zustand/react/shallow'

interface Props { map: maplibregl.Map }

export function EventLayer({ map }: Props) {
  const events = useAppStore(useShallow(s => s.events))
  const activeEvents = events.filter(e => e.status === 'active').slice(0, 8)

  useMapMarkers<AIEvent>(
    map,
    activeEvents,
    e => [e.lon, e.lat],
    e => {
      const wrapper = document.createElement('div')
      wrapper.innerHTML = eventIconSVG(e.severity)
      const el = wrapper.firstElementChild as HTMLElement
      el.title = e.description
      el.style.cursor = 'pointer'
      return el
    },
    (el, e) => {
      el.innerHTML = eventIconSVG(e.severity)
      el.title = e.description
    },
    [activeEvents],
  )

  return null
}
