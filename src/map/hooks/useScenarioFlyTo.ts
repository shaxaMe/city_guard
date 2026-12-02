import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useAppStore } from '../../store/useAppStore'
import { SCENARIO_CONFIGS } from '../../data/scenarios'

const DEFAULT_VIEW = { center: [63.5, 40.5] as [number, number], zoom: 5.5, pitch: 0, bearing: 0 }

export function useScenarioFlyTo(map: maplibregl.Map | null) {
  const scenarioMode = useAppStore(s => s.scenarioMode)
  const currentScenarioId = useAppStore(s => s.currentScenarioId)

  useEffect(() => {
    if (!map) return
    const fly = () => {
      if (scenarioMode) {
        const config = SCENARIO_CONFIGS[currentScenarioId]
        const { center, zoom, pitch, bearing, duration } = config.mapFlyTo
        map.flyTo({ center, zoom, pitch, bearing, duration, essential: true })
      } else {
        map.flyTo({ ...DEFAULT_VIEW, duration: 2000, essential: true })
      }
    }
    if (map.loaded()) {
      fly()
    } else {
      map.once('load', fly)
    }
  }, [map, scenarioMode, currentScenarioId])
}
