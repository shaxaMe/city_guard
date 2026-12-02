import { motion } from 'framer-motion'
import type { AIEvent } from '../../types'
import { AlertBadge } from './AlertBadge'
import { EVENT_TEMPLATES } from '../../data/ai-events'
import { SEVERITY_COLORS } from '../../utils/colorPalette'
import { EventTypeIcon } from '../icons/EventTypeIcon'


function timeAgo(timestamp: number): string {
  const diff = Math.floor((Date.now() - timestamp) / 1000)
  if (diff < 60) return `${diff} сек.`
  if (diff < 3600) return `${Math.floor(diff / 60)} мин.`
  return `${Math.floor(diff / 3600)} ч.`
}

interface EventCardProps {
  event: AIEvent
}

export function EventCard({ event }: EventCardProps) {
  const template = EVENT_TEMPLATES.find((t) => t.type === event.type)
  const color = SEVERITY_COLORS[event.severity]

  return (
    <motion.div
      initial={{ opacity: 0, x: 20, height: 0 }}
      animate={{ opacity: 1, x: 0, height: 'auto' }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      style={{ overflow: 'hidden' }}
    >
      <div
        style={{
          background: 'rgba(6,12,28,0.6)',
          border: `1px solid ${color}22`,
          borderLeft: `3px solid ${color}`,
          borderRadius: '6px',
          padding: '8px 10px',
          marginBottom: '6px',
          cursor: 'default',
        }}
      >
        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', opacity: 0.9 }}>
              <EventTypeIcon type={event.type} size={14} color={color} />
            </div>
            <span style={{ color: '#e8f4f8', fontSize: '11px', fontWeight: 600, letterSpacing: '0.03em' }}>
              {template?.label ?? event.type}
            </span>
          </div>
          <AlertBadge severity={event.severity} />
        </div>

        {/* City */}
        <div style={{ color: '#00d4ff', fontSize: '10px', letterSpacing: '0.05em', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: 4 }}>
          <svg width="8" height="10" viewBox="0 0 8 10" fill="none"><path d="M4 0C2 0 0 1.8 0 4c0 3 4 6 4 6s4-3 4-6c0-2.2-2-4-4-4z" fill="#00d4ff" opacity="0.8"/><circle cx="4" cy="4" r="1.5" fill="#060b14"/></svg>
          {event.cityName}
        </div>

        {/* Description */}
        <div style={{ color: 'rgba(200,220,240,0.7)', fontSize: '10px', marginBottom: '5px', lineHeight: 1.4 }}>
          {event.description}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div
              style={{
                width: '50px',
                height: '3px',
                background: 'rgba(0,212,255,0.15)',
                borderRadius: '2px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${event.confidence}%`,
                  height: '100%',
                  background: color,
                  borderRadius: '2px',
                }}
              />
            </div>
            <span style={{ color: 'rgba(200,220,240,0.5)', fontSize: '9px' }}>{event.confidence}%</span>
          </div>
          <span style={{ color: 'rgba(200,220,240,0.35)', fontSize: '9px' }}>{timeAgo(event.timestamp)}</span>
        </div>

        {/* Lifecycle progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginTop: '4px' }}>
          {(['active', 'investigating', 'resolved'] as const).map((step, i) => {
            const stepColors = { active: '#ff3366', investigating: '#ffcc00', resolved: '#00ff88' }
            const stepLabels = { active: 'ОБНАР.', investigating: 'РАССЛ.', resolved: 'УСТР.' }
            const currentIdx = ['active', 'investigating', 'resolved'].indexOf(event.status)
            const filled = i <= currentIdx
            const stepColor = filled ? stepColors[step] : 'rgba(200,220,240,0.15)'
            return (
              <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '3px', flex: 1 }}>
                {i > 0 && (
                  <div style={{ flex: 1, height: '1px', background: filled ? stepColors[step] : 'rgba(200,220,240,0.1)' }} />
                )}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: stepColor, border: `1px solid ${stepColor}` }} />
                  <span style={{ color: stepColor, fontSize: '7px', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{stepLabels[step]}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
