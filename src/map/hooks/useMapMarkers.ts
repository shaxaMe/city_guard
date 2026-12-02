import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'

export function useMapMarkers<T extends { id: string }>(
  map: maplibregl.Map | null,
  items: T[],
  getPosition: (item: T) => [number, number],
  createElement: (item: T) => HTMLElement,
  updateElement: (el: HTMLElement, item: T) => void,
  deps: unknown[],
) {
  const markerMapRef = useRef<Map<string, maplibregl.Marker>>(new Map())

  useEffect(() => {
    if (!map) return
    const existing = markerMapRef.current
    const incoming = new Map(items.map(i => [i.id, i]))

    for (const [id, item] of incoming) {
      const pos = getPosition(item)
      if (!existing.has(id)) {
        const el = createElement(item)
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(pos)
          .addTo(map)
        existing.set(id, marker)
      } else {
        const marker = existing.get(id)!
        marker.setLngLat(pos)
        updateElement(marker.getElement(), item)
      }
    }

    for (const [id, marker] of existing) {
      if (!incoming.has(id)) {
        marker.remove()
        existing.delete(id)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, ...deps])

  useEffect(() => {
    return () => {
      for (const marker of markerMapRef.current.values()) marker.remove()
      markerMapRef.current.clear()
    }
  }, [])
}
