import { useClockTick } from '../hooks/useClockTick'
import type { MockEventCard as MockEventCardType } from '../../types'

const SEVERITY_COLOR: Record<string, string> = {
  critical: '#ff3366',
  high: '#ff8800',
  medium: '#ffcc00',
}

const STATUS_COLOR: Record<string, string> = {
  'Предварительный сигнал': '#ffcc00',
  'Проверка оператором': '#ff8800',
  'Передано ответственному подразделению': '#00ff88',
  'Требуется проверка': '#ffcc00',
  'Информация передана поисковой группе': '#00ff88',
  'Активный мониторинг': '#00d4ff',
  'Операция активна': '#ff3366',
  'Материалы сохранены': '#00ff88',
}

interface Props {
  card: MockEventCardType
}

export function MockEventCard({ card }: Props) {
  const { timeStr } = useClockTick()
  const sevColor = SEVERITY_COLOR[card.severity] ?? '#00d4ff'
  const statusColor = STATUS_COLOR[card.statusLabel] ?? '#00d4ff'

  return (
    <div
      style={{
        background: 'rgba(4, 10, 24, 0.9)',
        border: `1px solid ${sevColor}33`,
        borderRadius: '6px',
        overflow: 'hidden',
        fontSize: '11px',
      }}
    >
      {/* Video feed placeholder */}
      <div
        style={{
          position: 'relative',
          height: '80px',
          background: '#000',
          overflow: 'hidden',
        }}
      >
        {/* Scan line animation */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: `linear-gradient(90deg, transparent, ${sevColor}88, transparent)`,
            animation: 'scanLine 2s linear infinite',
          }}
        />
        <style>{`
          @keyframes scanLine {
            0% { top: 0; }
            100% { top: 100%; }
          }
          @keyframes liveBlink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
        `}</style>

        {/* Grid overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${sevColor}08 1px, transparent 1px), linear-gradient(90deg, ${sevColor}08 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        />

        {/* LIVE badge */}
        <div
          style={{
            position: 'absolute',
            top: '6px',
            left: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <div
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#ff3366',
              animation: 'liveBlink 1s ease-in-out infinite',
            }}
          />
          <span style={{ color: '#ff3366', fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em' }}>LIVE</span>
        </div>

        {/* Coordinates */}
        <div
          style={{
            position: 'absolute',
            bottom: '6px',
            left: '8px',
            color: `${sevColor}bb`,
            fontSize: '8px',
            fontFamily: 'monospace',
            letterSpacing: '0.05em',
          }}
        >
          {card.location.split(',')[0].toUpperCase()}
        </div>

        {/* Time */}
        <div
          style={{
            position: 'absolute',
            bottom: '6px',
            right: '8px',
            color: 'rgba(200,220,240,0.5)',
            fontSize: '8px',
            fontFamily: 'monospace',
          }}
        >
          {timeStr}
        </div>
      </div>

      {/* Event info */}
      <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={{ color: sevColor, fontWeight: 700, fontSize: '10px', letterSpacing: '0.06em' }}>
            {card.type.toUpperCase()}
          </span>
          <span
            style={{
              background: `${sevColor}22`,
              color: sevColor,
              border: `1px solid ${sevColor}44`,
              borderRadius: '3px',
              padding: '1px 5px',
              fontSize: '8px',
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            {card.severity.toUpperCase()}
          </span>
        </div>

        <div style={{ color: 'rgba(200,220,240,0.6)', fontSize: '9px' }}>{card.location}</div>

        <div style={{ color: 'rgba(200,220,240,0.8)', fontSize: '10px', lineHeight: 1.4 }}>
          {card.description}
        </div>

        {/* Confidence bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: 'rgba(200,220,240,0.4)', fontSize: '8px', flexShrink: 0 }}>AI</span>
          <div
            style={{
              flex: 1,
              height: '3px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${card.confidence}%`,
                height: '100%',
                background: sevColor,
                borderRadius: '2px',
              }}
            />
          </div>
          <span style={{ color: sevColor, fontSize: '8px', fontWeight: 700 }}>{card.confidence}%</span>
        </div>

        {/* Status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            paddingTop: '3px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: statusColor,
              boxShadow: `0 0 4px ${statusColor}`,
              flexShrink: 0,
            }}
          />
          <span style={{ color: statusColor, fontSize: '9px', fontWeight: 600 }}>{card.statusLabel}</span>
        </div>

        {/* Units sent */}
        {card.unitsSent && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ color: 'rgba(200,220,240,0.4)', fontSize: '8px' }}>Подразделение:</span>
            <span style={{ color: '#00d4ff', fontSize: '9px', fontWeight: 600 }}>{card.unitsSent}</span>
          </div>
        )}
      </div>
    </div>
  )
}
