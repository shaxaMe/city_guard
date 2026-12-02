import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { AppState, Drone, ScenarioId } from '../types'
import { PRIMARY_CITIES } from '../data/uzbekistan-cities'
import { SCENARIO_ORDER } from '../data/scenarios'

function seedDrones(): Record<string, Drone> {
  const drones: Record<string, Drone> = {}
  const statuses: Drone['status'][] = ['patrolling', 'patrolling', 'patrolling', 'responding', 'charging', 'returning']
  let idx = 0

  // Tashkent gets extra drones spread across its districts
  const tashkent = PRIMARY_CITIES[0] // id: 'tashkent'
  const tashkentOffsets = [
    [-0.04, -0.03], [0.03, -0.02], [-0.01, 0.04], [0.05, 0.03],
    [-0.06, 0.01], [0.02, -0.05], [0.07, -0.01], [-0.03, 0.06],
    [0.00, 0.02],  [0.04, 0.05],  [-0.07, -0.02], [0.06, -0.04],
  ]
  for (const [dLon, dLat] of tashkentOffsets) {
    const id = `drone-tsh-${idx++}`
    drones[id] = {
      id,
      baseId: `base-tashkent-${idx}`,
      baseCityId: 'tashkent',
      status: statuses[idx % statuses.length],
      batteryPct: 45 + Math.floor(Math.random() * 50),
      lat: tashkent.lat + dLat,
      lon: tashkent.lon + dLon,
      altitude: 80 + Math.floor(Math.random() * 70),
    }
  }

  // Other cities get 1-2 drones each
  PRIMARY_CITIES.slice(1, 15).forEach(city => {
    const count = Math.min(2, Math.floor(city.bases / 6) + 1)
    for (let i = 0; i < count; i++) {
      const id = `drone-${idx++}`
      drones[id] = {
        id,
        baseId: `base-${city.id}-${i}`,
        baseCityId: city.id,
        status: statuses[idx % statuses.length],
        batteryPct: 40 + Math.floor(Math.random() * 55),
        lat: city.lat + (Math.random() - 0.5) * 0.3,
        lon: city.lon + (Math.random() - 0.5) * 0.3,
        altitude: 80 + Math.floor(Math.random() * 70),
      }
    }
  })
  return drones
}

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set) => ({
    selectedCityId: null,
    hoveredCityId: null,
    mapStyle: 'dark' as const,
    mapIs3D: false,
    drones: seedDrones(),
    events: [],
    activePanel: 'events',
    isRegionPanelOpen: false,
    systemOnline: true,
    totalHoursThisYear: 75920,
    totalActiveDrones: 192,
    todayIncidents: 0,

    selectCity: (cityId) =>
      set({ selectedCityId: cityId, isRegionPanelOpen: cityId !== null }),

    hoverCity: (cityId) => set({ hoveredCityId: cityId }),

    setMapStyle: (style) => set({ mapStyle: style }),
    setMapIs3D: (is3D) => set({ mapIs3D: is3D }),

    addEvent: (event) =>
      set((state) => ({
        events: [event, ...state.events].slice(0, 50),
        todayIncidents: state.todayIncidents + (event.severity === 'critical' || event.severity === 'high' ? 1 : 0),
      })),

    updateDrone: (droneId, patch) =>
      set((state) => ({
        drones: {
          ...state.drones,
          [droneId]: { ...state.drones[droneId], ...patch },
        },
      })),

    setActivePanel: (panel) => set({ activePanel: panel }),

    incrementIncidents: () =>
      set((state) => ({ todayIncidents: state.todayIncidents + 1 })),

    // Scenario state
    scenarioMode: false,
    currentScenarioId: 'intro' as ScenarioId,
    scenarioProgress: 0,
    isAutoAdvancing: false,
    cinematicFollow: false,

    setCinematicFollow: (on) => set({ cinematicFollow: on }),

    setScenarioMode: (on) =>
      set({ scenarioMode: on, currentScenarioId: 'intro', scenarioProgress: 0, cinematicFollow: on }),

    goToScenario: (id) =>
      set({ currentScenarioId: id, scenarioProgress: 0 }),

    nextScenario: () =>
      set((state) => {
        const idx = SCENARIO_ORDER.indexOf(state.currentScenarioId)
        const next = SCENARIO_ORDER[Math.min(idx + 1, SCENARIO_ORDER.length - 1)]
        return { currentScenarioId: next, scenarioProgress: 0 }
      }),

    prevScenario: () =>
      set((state) => {
        const idx = SCENARIO_ORDER.indexOf(state.currentScenarioId)
        const prev = SCENARIO_ORDER[Math.max(idx - 1, 0)]
        return { currentScenarioId: prev, scenarioProgress: 0 }
      }),

    setScenarioProgress: (p) => set({ scenarioProgress: p }),

    setAutoAdvancing: (on) => set({ isAutoAdvancing: on }),
  }))
)
