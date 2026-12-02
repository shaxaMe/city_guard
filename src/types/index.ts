export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low'

export type AIEventType =
  | 'fight_detected'
  | 'crowd_anomaly'
  | 'abandoned_object'
  | 'unauthorized_gathering'
  | 'suspicious_vehicle'
  | 'perimeter_breach'

export type DroneStatus = 'patrolling' | 'responding' | 'charging' | 'offline' | 'returning'

export interface City {
  id: string
  name: string
  lat: number
  lon: number
  region: string
  bases: number
  population: number
}

export interface AIEvent {
  id: string
  type: AIEventType
  cityId: string
  cityName: string
  lat: number
  lon: number
  timestamp: number
  severity: SeverityLevel
  confidence: number
  droneId: string
  description: string
  status: 'active' | 'resolved' | 'investigating'
}

export interface Drone {
  id: string
  baseId: string
  baseCityId: string
  status: DroneStatus
  batteryPct: number
  lat: number
  lon: number
  altitude: number
  targetLat?: number
  targetLon?: number
  currentEventId?: string
}

export type MapStyle = 'dark' | 'satellite'

export interface AppState {
  selectedCityId: string | null
  hoveredCityId: string | null
  mapStyle: MapStyle
  mapIs3D: boolean
  drones: Record<string, Drone>
  events: AIEvent[]
  activePanel: 'fleet' | 'events' | 'stats' | null
  isRegionPanelOpen: boolean
  systemOnline: boolean
  totalHoursThisYear: number
  totalActiveDrones: number
  todayIncidents: number

  // Scenario presentation state
  scenarioMode: boolean
  currentScenarioId: ScenarioId
  scenarioProgress: number
  isAutoAdvancing: boolean

  selectCity: (cityId: string | null) => void
  hoverCity: (cityId: string | null) => void
  setMapStyle: (style: MapStyle) => void
  setMapIs3D: (is3D: boolean) => void
  addEvent: (event: AIEvent) => void
  updateDrone: (droneId: string, patch: Partial<Drone>) => void
  setActivePanel: (panel: AppState['activePanel']) => void
  incrementIncidents: () => void

  cinematicFollow: boolean
  setCinematicFollow: (on: boolean) => void

  // Scenario actions
  setScenarioMode: (on: boolean) => void
  goToScenario: (id: ScenarioId) => void
  nextScenario: () => void
  prevScenario: () => void
  setScenarioProgress: (p: number) => void
  setAutoAdvancing: (on: boolean) => void
}

export type ScenarioId =
  | 'intro'
  | 'system'
  | 'scenario_conflict'
  | 'scenario_missing'
  | 'scenario_vip'
  | 'scenario_detention'
  | 'conclusion'

export type OverlayType =
  | 'conflict_zone'
  | 'search_grid'
  | 'secure_perimeter'
  | 'tactical_zone'

export interface MockEventCard {
  type: string
  severity: 'critical' | 'high' | 'medium'
  location: string
  confidence: number
  description: string
  statusLabel: string
  unitsSent?: string
}

export interface MapFlyToConfig {
  center: [number, number]
  zoom: number
  pitch: number
  bearing: number
  duration: number
}

export interface ScenarioConfig {
  id: ScenarioId
  titleRu: string
  titleEn: string
  durationSeconds: number
  mapFlyTo: MapFlyToConfig
  overlayType: OverlayType | null
  overlayLat: number | null
  overlayLon: number | null
  narrativeLines: string[]
  eventCardMock: MockEventCard | null
}
