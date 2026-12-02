import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'
import { PRIMARY_CITIES } from '../../data/uzbekistan-cities'
import { GlassPanel } from '../widgets/GlassPanel'
import { AlertBadge } from '../widgets/AlertBadge'
import { EVENT_TEMPLATES } from '../../data/ai-events'

export function RegionDetailPanel() {
  const selectedCityId = useAppStore((s) => s.selectedCityId)
  const selectCity = useAppStore((s) => s.selectCity)
  const events = useAppStore((s) => s.events)
  const drones = useAppStore((s) => s.drones)

  const city = selectedCityId ? PRIMARY_CITIES.find((c) => c.id === selectedCityId) : null
  const cityEvents = city ? events.filter((e) => e.cityId === city.id).slice(0, 5) : []
  const cityDrones = city ? Object.values(drones).filter((d) => d.baseCityId === city.id) : []
  const activeDrones = cityDrones.filter((d) => d.status === 'patrolling' || d.status === 'responding')

  return (
    <AnimatePresence>
      {city && (
        <motion.div
          key={city.id}
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 22, stiffness: 180 }}
          style={{
            position: 'fixed',
            top: '64px',
            right: '316px',
            bottom: '64px',
            width: '260px',
            zIndex: 60,
            pointerEvents: 'auto',
          }}
        >
          <GlassPanel style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div
              style={{
                padding: '12px 14px',
                borderBottom: '1px solid rgba(0,212,255,0.12)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexShrink: 0,
              }}
            >
              <div>
                <div style={{ color: '#e8f4f8', fontSize: '14px', fontWeight: 700, letterSpacing: '0.03em' }}>
                  {city.name}
                </div>
                <div style={{ color: 'rgba(0,212,255,0.6)', fontSize: '9px', letterSpacing: '0.1em', marginTop: '2px' }}>
                  {city.region.toUpperCase()}
                </div>
              </div>
              <button
                onClick={() => selectCity(null)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(200,220,240,0.6)',
                  width: '24px',
                  height: '24px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'inherit',
                }}
              >
                ✕
              </button>
            </div>

            {/* Stats grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                padding: '10px 12px',
                borderBottom: '1px solid rgba(0,212,255,0.08)',
                flexShrink: 0,
              }}
            >
              {[
                { label: 'БАЗ', value: city.bases, color: '#00d4ff' },
                { label: 'АКТИВНЫХ', value: activeDrones.length, color: '#00ff88' },
                { label: 'СОБЫТИЙ', value: cityEvents.length, color: cityEvents.length > 0 ? '#ff8800' : '#00d4ff' },
                { label: 'РАДИУС', value: `${Math.round(city.bases * 8)} КМ`, color: '#00d4ff' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: 'rgba(0,212,255,0.04)',
                    border: '1px solid rgba(0,212,255,0.1)',
                    borderRadius: '6px',
                    padding: '8px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ color: stat.color, fontSize: '18px', fontWeight: 700, lineHeight: 1 }}>
                    {stat.value}
                  </div>
                  <div style={{ color: 'rgba(200,220,240,0.4)', fontSize: '8px', letterSpacing: '0.1em', marginTop: '3px' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Coverage visual */}
            <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(0,212,255,0.08)', flexShrink: 0 }}>
              <div style={{ color: 'rgba(0,212,255,0.5)', fontSize: '8px', letterSpacing: '0.12em', marginBottom: '6px' }}>
                ПОКРЫТИЕ
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ flex: 1, height: '6px', background: 'rgba(0,212,255,0.1)', borderRadius: '3px' }}>
                  <div
                    style={{
                      width: `${Math.min(100, (city.bases / 18) * 100)}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #00d4ff, #00ff88)',
                      borderRadius: '3px',
                    }}
                  />
                </div>
                <span style={{ color: '#00d4ff', fontSize: '10px', flexShrink: 0 }}>
                  {Math.round((city.bases / 18) * 100)}%
                </span>
              </div>
            </div>

            {/* Recent events */}
            <div style={{ padding: '10px 12px', flex: 1, overflowY: 'auto', minHeight: 0 }}>
              <div style={{ color: 'rgba(0,212,255,0.5)', fontSize: '8px', letterSpacing: '0.12em', marginBottom: '6px' }}>
                ПОСЛЕДНИЕ СОБЫТИЯ
              </div>
              {cityEvents.length === 0 ? (
                <div style={{ color: 'rgba(200,220,240,0.25)', fontSize: '10px', textAlign: 'center', marginTop: '12px' }}>
                  Нет событий
                </div>
              ) : (
                cityEvents.map((event) => {
                  const template = EVENT_TEMPLATES.find((t) => t.type === event.type)
                  return (
                    <div
                      key={event.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '5px 0',
                        borderBottom: '1px solid rgba(0,212,255,0.05)',
                      }}
                    >
                      <span style={{ fontSize: '11px' }}>{template?.icon}</span>
                      <span style={{ flex: 1, color: 'rgba(200,220,240,0.7)', fontSize: '10px', lineHeight: 1.3 }}>
                        {template?.label}
                      </span>
                      <AlertBadge severity={event.severity} />
                    </div>
                  )
                })
              )}
            </div>

            {/* Population */}
            <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(0,212,255,0.08)', flexShrink: 0 }}>
              <span style={{ color: 'rgba(200,220,240,0.3)', fontSize: '9px' }}>
                👥 Население: {city.population.toLocaleString('ru-RU')}
              </span>
            </div>
          </GlassPanel>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
