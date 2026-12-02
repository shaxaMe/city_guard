import { useDemoPatrol } from '../hooks/useDemoPatrol'
import type * as maplibregl from 'maplibre-gl'

interface Props { map: maplibregl.Map }

export function DemoPatrolLayer({ map }: Props) {
  useDemoPatrol(map)
  return null
}
