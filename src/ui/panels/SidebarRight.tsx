import { AnimatePresence } from 'framer-motion'
import { GlassPanel } from '../widgets/GlassPanel'
import { EventCard } from '../widgets/EventCard'
import { useAppStore } from '../../store/useAppStore'

export function SidebarRight() {
  const events = useAppStore((s) => s.events)
  const todayIncidents = useAppStore((s) => s.todayIncidents)

  const activeCount = events.filter((e) => e.status === 'active').length

  return (
    <div
      style={{
        position: 'fixed',
        top: '64px',
        right: '12px',
        bottom: '64px',
        width: '290px',
        zIndex: 50,
        pointerEvents: 'auto',
      }}
    >
      <GlassPanel style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div
          style={{
            padding: '10px 12px 8px',
            borderBottom: '1px solid rgba(0,212,255,0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ color: '#00d4ff', fontSize: '10px', fontWeight: 700, letterSpacing: '0.12em' }}>
            ✦ AI СОБЫТИЯ
          </span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span
              style={{
                background: 'rgba(255,51,102,0.15)',
                border: '1px solid rgba(255,51,102,0.3)',
                color: '#ff3366',
                fontSize: '9px',
                padding: '2px 6px',
                borderRadius: '3px',
                letterSpacing: '0.05em',
              }}
            >
              {activeCount} АКТИВНО
            </span>
            <span style={{ color: 'rgba(200,220,240,0.4)', fontSize: '9px' }}>
              Σ {todayIncidents} сег.
            </span>
          </div>
        </div>

        {/* AI filter tags */}
        <div
          style={{
            padding: '6px 10px',
            borderBottom: '1px solid rgba(0,212,255,0.06)',
            display: 'flex',
            gap: '5px',
            flexShrink: 0,
          }}
        >
          {['ВСЕ', 'КРИТ', 'ВЫСОК', 'СРЕДН'].map((tag) => (
            <span
              key={tag}
              style={{
                background: tag === 'ВСЕ' ? 'rgba(0,212,255,0.12)' : 'transparent',
                border: `1px solid ${tag === 'ВСЕ' ? 'rgba(0,212,255,0.3)' : 'rgba(0,212,255,0.1)'}`,
                color: tag === 'ВСЕ' ? '#00d4ff' : 'rgba(200,220,240,0.4)',
                fontSize: '8px',
                padding: '2px 6px',
                borderRadius: '3px',
                cursor: 'pointer',
                letterSpacing: '0.08em',
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Event feed */}
        <div style={{ padding: '8px', overflowY: 'auto', flex: 1 }}>
          {events.length === 0 ? (
            <div style={{ color: 'rgba(200,220,240,0.3)', fontSize: '11px', textAlign: 'center', marginTop: '20px' }}>
              Ожидание событий...
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '6px 12px',
            borderTop: '1px solid rgba(0,212,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#00ff88',
              boxShadow: '0 0 6px #00ff88',
            }}
          />
          <span style={{ color: 'rgba(200,220,240,0.4)', fontSize: '9px', letterSpacing: '0.08em' }}>
            AI-АНАЛИТИКА АКТИВНА · REALTIME
          </span>
        </div>
      </GlassPanel>
    </div>
  )
}
