import { useCinematicDrone } from '../hooks/useCinematicDrone'
import type * as maplibregl from 'maplibre-gl'

interface Props { map: maplibregl.Map }

export function CinematicLayer({ map }: Props) {
  useCinematicDrone(map)
  return null
}
