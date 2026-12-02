import { useEffect } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { PRIMARY_CITIES } from '../../data/uzbekistan-cities'
import { EVENT_TEMPLATES, pickRandom, generateEventId } from '../../data/ai-events'
import type { AIEvent, SeverityLevel } from '../../types'

function weightedSeverity(): SeverityLevel {
  const r = Math.random()
  if (r < 0.05) return 'critical'
  if (r < 0.18) return 'high'
  if (r < 0.50) return 'medium'
  return 'low'
}

export function useEventSimulator() {
  const addEvent = useAppStore((s) => s.addEvent)
  const drones = useAppStore((s) => s.drones)

  useEffect(() => {
    const schedule = () => {
      const city = pickRandom(PRIMARY_CITIES)
      const template = pickRandom(EVENT_TEMPLATES)
      const severity = weightedSeverity()
      const droneList = Object.values(drones)
      const drone = pickRandom(droneList)

      const event: AIEvent = {
        id: generateEventId(),
        type: template.type,
        cityId: city.id,
        cityName: city.name,
        lat: city.lat + (Math.random() - 0.5) * 0.08,
        lon: city.lon + (Math.random() - 0.5) * 0.08,
        timestamp: Date.now(),
        severity,
        confidence: 72 + Math.floor(Math.random() * 27),
        droneId: drone?.id ?? 'drone-0',
        description: pickRandom(template.descriptions),
        status: 'active',
      }
      addEvent(event)

      const delay = 5000 + Math.random() * 7000
      timeoutId = window.setTimeout(schedule, delay)
    }

    let timeoutId = window.setTimeout(schedule, 2000)
    return () => clearTimeout(timeoutId)
  }, [addEvent, drones])
}
