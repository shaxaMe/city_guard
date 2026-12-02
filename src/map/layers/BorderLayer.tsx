import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import { UZBEKISTAN_BORDER } from '../../data/uzbekistan-border'

const SOURCE_ID = 'uzbekistan-border'
const LAYER_ID = 'uzbekistan-border-line'

interface Props { map: maplibregl.Map }

export function BorderLayer({ map }: Props) {
  useEffect(() => {
    const add = () => {
      if (!map.getSource(SOURCE_ID)) {
        map.addSource(SOURCE_ID, {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: UZBEKISTAN_BORDER },
            properties: {},
          },
        })
      }
      if (!map.getLayer(LAYER_ID)) {
        map.addLayer({
          id: LAYER_ID,
          type: 'line',
          source: SOURCE_ID,
          paint: { 'line-color': '#00aacc', 'line-width': 1.5, 'line-opacity': 0.7 },
        })
      }
    }

    map.on('style.load', add)
    if (map.isStyleLoaded()) add()

    return () => {
      map.off('style.load', add)
      if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID)
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
    }
  }, [map])

  return null
}
