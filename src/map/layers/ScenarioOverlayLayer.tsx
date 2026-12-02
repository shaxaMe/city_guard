import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import type { Feature, Polygon } from 'geojson'
import { useAppStore } from '../../store/useAppStore'
import { SCENARIO_CONFIGS } from '../../data/scenarios'
import type { OverlayType } from '../../types'
import { useShallow } from 'zustand/react/shallow'

const SOURCE_ID = 'scenario-overlay'
const FILL_LAYER = 'scenario-overlay-fill'
const LINE_LAYER = 'scenario-overlay-line'

function circlePolygon(lon: number, lat: number, radiusKm: number, steps = 48): number[][] {
  const coords: number[][] = []
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 2 * Math.PI
    coords.push([
      lon + (radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180))) * Math.cos(a),
      lat + (radiusKm / 110.574) * Math.sin(a),
    ])
  }
  return coords
}

function buildGeometry(type: OverlayType, lat: number, lon: number) {
  const features: Feature<Polygon>[] = []

  if (type === 'conflict_zone') {
    features.push({
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [circlePolygon(lon, lat, 0.8)] },
      properties: { fill: 'rgba(180,20,40,0.15)', line: '#cc1133' },
    })
  } else if (type === 'search_grid') {
    const size = 0.004
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const cx = lon + c * size * 2
        const cy = lat + r * size * 2
        features.push({
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [[[cx-size,cy-size],[cx+size,cy-size],[cx+size,cy+size],[cx-size,cy+size],[cx-size,cy-size]]],
          },
          properties: { fill: 'rgba(180,160,0,0.12)', line: '#bbaa00' },
        })
      }
    }
  } else if (type === 'secure_perimeter') {
    ;[0.4, 0.7, 1.1].forEach(r => {
      features.push({
        type: 'Feature',
        geometry: { type: 'Polygon', coordinates: [circlePolygon(lon, lat, r)] },
        properties: { fill: 'rgba(0,80,160,0.08)', line: '#0066aa' },
      })
    })
  } else if (type === 'tactical_zone') {
    const r = 0.007
    const pts = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * 2 * Math.PI
      return [lon + r * Math.cos(a), lat + r * Math.sin(a)]
    })
    pts.push(pts[0])
    features.push({
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [pts] },
      properties: { fill: 'rgba(180,80,0,0.12)', line: '#cc6600' },
    })
  }

  return { type: 'FeatureCollection' as const, features }
}

interface Props { map: maplibregl.Map }

export function ScenarioOverlayLayer({ map }: Props) {
  const { scenarioMode, currentScenarioId } = useAppStore(
    useShallow(s => ({ scenarioMode: s.scenarioMode, currentScenarioId: s.currentScenarioId })),
  )

  useEffect(() => {
    const cleanup = () => {
      if (map.getLayer(LINE_LAYER)) map.removeLayer(LINE_LAYER)
      if (map.getLayer(FILL_LAYER)) map.removeLayer(FILL_LAYER)
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
    }

    const add = () => {
      cleanup()
      if (!scenarioMode) return
      const cfg = SCENARIO_CONFIGS[currentScenarioId]
      if (!cfg.overlayType || cfg.overlayLat == null || cfg.overlayLon == null) return

      const geojson = buildGeometry(cfg.overlayType, cfg.overlayLat, cfg.overlayLon)
      const fillColor = geojson.features[0]?.properties?.fill ?? 'rgba(100,100,100,0.1)'
      const lineColor = geojson.features[0]?.properties?.line ?? '#888888'

      map.addSource(SOURCE_ID, { type: 'geojson', data: geojson })
      map.addLayer({ id: FILL_LAYER, type: 'fill', source: SOURCE_ID, paint: { 'fill-color': fillColor, 'fill-opacity': 1 } })
      map.addLayer({ id: LINE_LAYER, type: 'line', source: SOURCE_ID, paint: { 'line-color': lineColor, 'line-width': 1.5 } })
    }

    map.on('style.load', add)
    if (map.isStyleLoaded()) add()

    return () => {
      map.off('style.load', add)
      cleanup()
    }
  }, [map, scenarioMode, currentScenarioId])

  return null
}
