import { useState } from 'react'
import { GlassPanel } from '../widgets/GlassPanel'
import { DroneStatusCard } from '../widgets/DroneStatusCard'
import { EventCard } from '../widgets/EventCard'
import { useAppStore } from '../../store/useAppStore'
import { PRIMARY_CITIES, UNIQUE_REGIONS } from '../../data/uzbekistan-cities'
import { useMap } from '../../map/MapContext'

type Tab = 'fleet' | 'regions' | 'events'

export function SidebarLeft() {
  const [activeTab, setActiveTab] = useState<Tab>('fleet')
  const drones = useAppStore((s) => s.drones)
  const selectedCityId = useAppStore((s) => s.selectedCityId)
  const selectCity = useAppStore((s) => s.selectCity)
  const events = useAppStore((s) => s.events)
  const map = useMap()

  const droneList = Object.values(drones).slice(0, 15)
  const activeEvents = events.filter((e) => e.status === 'active').slice(0, 8)

  return (
    <div
      style={{
        position: 'fixed',
        top: '64px',
        left: '12px',
        bottom: '64px',
        width: '280px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'auto',
      }}
    >
      <GlassPanel style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {/* Tab header */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(0,212,255,0.1)', flexShrink: 0 }}>
          {([
            { key: 'fleet' as Tab, label: 'ФЛОТ', badge: droneList.filter((d) => d.status === 'patrolling').length, badgeColor: '#00ff88' },
            { key: 'regions' as Tab, label: 'РЕГИОНЫ', badge: null, badgeColor: '' },
            { key: 'events' as Tab, label: 'СОБЫТИЯ', badge: activeEvents.length || null, badgeColor: '#ff3366' },
          ]).map(({ key, label, badge, badgeColor }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={{
                flex: 1,
                padding: '9px 4px',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${activeTab === key ? '#00d4ff' : 'transparent'}`,
                color: activeTab === key ? '#00d4ff' : 'rgba(200,220,240,0.35)',
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.1em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                transition: 'all 0.15s ease',
              }}
            >
              {label}
              {badge !== null && badge > 0 && (
                <span style={{ background: badgeColor, color: '#060b14', borderRadius: '8px', padding: '0 4px', fontSize: '8px', fontWeight: 700, lineHeight: '14px' }}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }}>
          {activeTab === 'fleet' && droneList.map((drone) => (
            <DroneStatusCard key={drone.id} drone={drone} />
          ))}

          {activeTab === 'regions' && PRIMARY_CITIES.map((city) => {
            const cityEvents = events.filter((e) => e.cityId === city.id && e.status === 'active')
            const isSelected = selectedCityId === city.id
            return (
              <div
                key={city.id}
                onClick={() => {
                  const next = isSelected ? null : city.id
                  selectCity(next)
                  if (next && map) {
                    map.flyTo({ center: [city.lon, city.lat], zoom: 11, pitch: 35, duration: 1400, essential: true })
                  }
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '5px 8px',
                  borderRadius: '4px',
                  marginBottom: '2px',
                  cursor: 'pointer',
                  background: isSelected ? 'rgba(0,212,255,0.12)' : 'transparent',
                  border: `1px solid ${isSelected ? 'rgba(0,212,255,0.3)' : 'transparent'}`,
                  transition: 'all 0.15s ease',
                }}
              >
                <div>
                  <div style={{ color: isSelected ? '#00d4ff' : '#e8f4f8', fontSize: '11px', fontWeight: isSelected ? 600 : 400 }}>
                    {city.name}
                  </div>
                  <div style={{ color: 'rgba(200,220,240,0.4)', fontSize: '9px' }}>{city.region}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#00d4ff', fontSize: '10px' }}>{city.bases} б.</div>
                  {cityEvents.length > 0 && (
                    <div style={{ color: '#ff8800', fontSize: '9px', display: 'flex', alignItems: 'center', gap: 2 }}>
                      <svg width="9" height="9" viewBox="0 0 10 10" fill="none"><path d="M5 1L9.5 9H0.5L5 1Z" stroke="#ff8800" strokeWidth="1.2" fill="rgba(255,136,0,0.15)"/><line x1="5" y1="4" x2="5" y2="6.5" stroke="#ff8800" strokeWidth="1.2" strokeLinecap="round"/><circle cx="5" cy="7.8" r="0.6" fill="#ff8800"/></svg>
                      {cityEvents.length}
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {activeTab === 'events' && (
            activeEvents.length === 0
              ? <div style={{ color: 'rgba(200,220,240,0.3)', fontSize: '10px', textAlign: 'center', paddingTop: '20px' }}>Активных событий нет</div>
              : activeEvents.map((event) => <EventCard key={event.id} event={event} />)
          )}
        </div>
      </GlassPanel>

      {/* Suppress unused import */}
      <div style={{ display: 'none' }}>{UNIQUE_REGIONS.length}</div>
    </div>
  )
}
