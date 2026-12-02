import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import { MapContext } from './MapContext'
import { BorderLayer } from './layers/BorderLayer'
import { CoverageLayer } from './layers/CoverageLayer'
import { CityLayer } from './layers/CityLayer'
import { DroneLayer } from './layers/DroneLayer'
import { EventLayer } from './layers/EventLayer'
import { ScenarioOverlayLayer } from './layers/ScenarioOverlayLayer'
import { DemoPatrolLayer } from './layers/DemoPatrolLayer'
import { CinematicLayer } from './layers/CinematicLayer'
import { useScenarioFlyTo } from './hooks/useScenarioFlyTo'
import { useAppStore } from '../store/useAppStore'

const STYLES = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  satellite: {
    version: 8 as const,
    glyphs: 'https://fonts.openmaptiles.org/{fontstack}/{range}.pbf',
    sources: {
      sat: {
        type: 'raster' as const,
        tiles: ['https://server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        attribution: '© Esri',
        maxzoom: 19,
      },
      labels: {
        type: 'raster' as const,
        tiles: ['https://server.arcgisonline.com/arcgis/rest/services/Reference/World_Boundaries_and_Places_Alternate/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        maxzoom: 19,
      },
    },
    layers: [
      { id: 'sat', type: 'raster' as const, source: 'sat' },
      { id: 'labels', type: 'raster' as const, source: 'labels', paint: { 'raster-opacity': 0.75 } },
    ],
  },
}

function ScenarioController({ map }: { map: maplibregl.Map }) {
  useScenarioFlyTo(map)
  return null
}

function StyleAndPitchController({ map }: { map: maplibregl.Map }) {
  const mapStyle = useAppStore(s => s.mapStyle)
  const mapIs3D = useAppStore(s => s.mapIs3D)

  useEffect(() => {
    const style = mapStyle === 'satellite' ? STYLES.satellite : STYLES.dark
    map.setStyle(style as Parameters<typeof map.setStyle>[0])
  }, [map, mapStyle])

  useEffect(() => {
    map.easeTo({ pitch: mapIs3D ? 50 : 0, duration: 600 })
  }, [map, mapIs3D])

  return null
}

export function MapScene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLES.dark,
      center: [63.5, 40.5],
      zoom: 5.5,
      minZoom: 3.5,
      maxZoom: 16,
      pitch: 0,
      bearing: 0,
      attributionControl: false,
    })

    mapRef.current = map
    map.on('load', () => setMapLoaded(true))

    return () => {
      map.remove()
      mapRef.current = null
      setMapLoaded(false)
    }
  }, [])

  const map = mapRef.current

  return (
    <MapContext.Provider value={map}>
      <div
        ref={containerRef}
        style={{ position: 'fixed', inset: 0, zIndex: 0, background: '#060b14' }}
      />

      <div
        id="city-tooltip"
        style={{
          display: 'none',
          position: 'fixed',
          bottom: 72,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(6,11,20,0.92)',
          border: '1px solid #1e6ea0',
          color: '#c8dce8',
          fontSize: 11,
          letterSpacing: '0.08em',
          padding: '4px 14px',
          pointerEvents: 'none',
          zIndex: 20,
          fontFamily: 'monospace',
          whiteSpace: 'nowrap',
        }}
      />

      {mapLoaded && map && (
        <>
          <StyleAndPitchController map={map} />
          <BorderLayer map={map} />
          <CoverageLayer map={map} />
          <CityLayer map={map} />
          <DroneLayer map={map} />
          <EventLayer map={map} />
          <ScenarioOverlayLayer map={map} />
          <DemoPatrolLayer map={map} />
          <CinematicLayer map={map} />
          <ScenarioController map={map} />
        </>
      )}
    </MapContext.Provider>
  )
}
