import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import { PRIMARY_CITIES } from '../../data/uzbekistan-cities'

const SOURCE_ID = 'coverage-zones'
const FILL_LAYER = 'coverage-fill'
const LINE_LAYER = 'coverage-line'

function circlePolygon(lon: number, lat: number, radiusKm: number, steps = 32): number[][] {
  const coords: number[][] = []
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * 2 * Math.PI
    const dLon = (radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180))) * Math.cos(angle)
    const dLat = (radiusKm / 110.574) * Math.sin(angle)
    coords.push([lon + dLon, lat + dLat])
  }
  return coords
}

interface Props { map: maplibregl.Map }

export function CoverageLayer({ map }: Props) {
  useEffect(() => {
    const features = PRIMARY_CITIES.map(city => ({
      type: 'Feature' as const,
      geometry: { type: 'Polygon' as const, coordinates: [circlePolygon(city.lon, city.lat, 15)] },
      properties: { cityId: city.id },
    }))

    const add = () => {
      if (!map.getSource(SOURCE_ID)) {
        map.addSource(SOURCE_ID, { type: 'geojson', data: { type: 'FeatureCollection', features } })
      }
      if (!map.getLayer(FILL_LAYER)) {
        map.addLayer({ id: FILL_LAYER, type: 'fill', source: SOURCE_ID, paint: { 'fill-color': '#1a4a7a', 'fill-opacity': 0.1 } })
      }
      if (!map.getLayer(LINE_LAYER)) {
        map.addLayer({ id: LINE_LAYER, type: 'line', source: SOURCE_ID, paint: { 'line-color': '#1e6ea0', 'line-width': 0.8, 'line-opacity': 0.4 } })
      }
    }

    map.on('style.load', add)
    if (map.isStyleLoaded()) add()

    return () => {
      map.off('style.load', add)
      if (map.getLayer(LINE_LAYER)) map.removeLayer(LINE_LAYER)
      if (map.getLayer(FILL_LAYER)) map.removeLayer(FILL_LAYER)
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
    }
  }, [map])

  return null
}
