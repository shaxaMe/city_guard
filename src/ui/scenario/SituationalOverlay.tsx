import { useEffect, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from '../../store/useAppStore'
import { GlassPanel } from '../widgets/GlassPanel'
import { useClockTick } from '../hooks/useClockTick'

const COMMS = [
  'ОМ-4 → Центр: Позиция занята. Готовы.',
  'Центр → ОМ-6: Удерживайте северный периметр.',
  'ОМ-9 → Центр: Визуальный контакт. Подтверждаем.',
  'Центр → Все: Воздушный обзор активен. Продолжаем.',
  'ОМ-4 → Центр: Движение на 11 часов. Фиксируем.',
  'Центр → ОМ-9: Скорректируйте позицию — 50 м севернее.',
  'ОМ-6 → Центр: Принято. Выдвигаемся.',
  'Дрон: Высота 95 м. Батарея 72%. Статус OK.',
]

export function SituationalOverlay() {
  const { scenarioMode, currentScenarioId } = useAppStore(
    useShallow((s) => ({ scenarioMode: s.scenarioMode, currentScenarioId: s.currentScenarioId }))
  )
  const { timeStr } = useClockTick()
  const [commsLog, setCommsLog] = useState<string[]>([])
  const logRef = useRef<HTMLDivElement>(null)
  const idxRef = useRef(0)

  useEffect(() => {
    if (!scenarioMode || (currentScenarioId !== 'scenario_vip' && currentScenarioId !== 'scenario_detention')) {
      setCommsLog([])
      return
    }
    setCommsLog([COMMS[0]])
    const id = setInterval(() => {
      idxRef.current = (idxRef.current + 1) % COMMS.length
      setCommsLog((prev) => [COMMS[idxRef.current], ...prev].slice(0, 6))
    }, 2800)
    return () => clearInterval(id)
  }, [scenarioMode, currentScenarioId])

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = 0
  }, [commsLog])

  if (!scenarioMode) return null
  if (currentScenarioId !== 'scenario_vip' && currentScenarioId !== 'scenario_detention') return null

  const isVip = currentScenarioId === 'scenario_vip'

  return (
    <GlassPanel
      style={{
        position: 'fixed',
        bottom: '72px',
        left: '12px',
        width: '230px',
        zIndex: 50,
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'none',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: '5px',
                height: '5px',
                borderRadius: '50%',
                background: '#00ff88',
                opacity: 0.6 + i * 0.15,
                animation: `pulse ${1 + i * 0.3}s ease-in-out infinite alternate`,
              }}
            />
          ))}
        </div>
        <span style={{ color: '#00d4ff', fontSize: '9px', fontWeight: 700, letterSpacing: '0.12em' }}>
          СИТУАЦИОННЫЙ ЦЕНТР
        </span>
      </div>

      {/* Mini map */}
      <div
        style={{
          position: 'relative',
          height: '80px',
          background: 'rgba(0,20,40,0.8)',
          borderRadius: '4px',
          border: '1px solid rgba(0,212,255,0.15)',
          overflow: 'hidden',
        }}
      >
        {/* Grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(rgba(0,212,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.08) 1px, transparent 1px)`,
            backgroundSize: '16px 16px',
          }}
        />

        {/* Unit dots */}
        {(isVip
          ? [
              { x: '50%', y: '50%', color: '#00d4ff', label: 'VIP' },
              { x: '25%', y: '30%', color: '#00ff88', label: 'O1' },
              { x: '75%', y: '30%', color: '#00ff88', label: 'O2' },
              { x: '50%', y: '75%', color: '#00ff88', label: 'O3' },
            ]
          : [
              { x: '50%', y: '50%', color: '#ff8800', label: 'ЦЕЛ' },
              { x: '20%', y: '25%', color: '#ffcc00', label: 'ОМ4' },
              { x: '80%', y: '25%', color: '#ffcc00', label: 'ОМ6' },
              { x: '20%', y: '70%', color: '#ffcc00', label: 'ОМ9' },
              { x: '80%', y: '70%', color: '#00ff88', label: 'РЕЗ' },
            ]
        ).map((u, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: u.x,
              top: u.y,
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1px',
            }}
          >
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: u.color,
                boxShadow: `0 0 4px ${u.color}`,
              }}
            />
            <div style={{ color: u.color, fontSize: '6px', fontWeight: 700, whiteSpace: 'nowrap' }}>{u.label}</div>
          </div>
        ))}

        {/* Time */}
        <div
          style={{
            position: 'absolute',
            bottom: '4px',
            right: '6px',
            color: 'rgba(0,212,255,0.4)',
            fontSize: '7px',
            fontFamily: 'monospace',
          }}
        >
          {timeStr}
        </div>
      </div>

      {/* Comms log */}
      <div>
        <div style={{ color: 'rgba(0,212,255,0.4)', fontSize: '8px', letterSpacing: '0.1em', marginBottom: '5px' }}>
          КАНАЛ СВЯЗИ
        </div>
        <div
          ref={logRef}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
            maxHeight: '90px',
            overflow: 'hidden',
          }}
        >
          {commsLog.map((msg, i) => (
            <div
              key={i}
              style={{
                color: i === 0 ? 'rgba(200,220,240,0.9)' : 'rgba(200,220,240,0.4)',
                fontSize: '9px',
                lineHeight: 1.4,
                transition: 'opacity 0.3s',
                borderLeft: i === 0 ? '2px solid rgba(0,212,255,0.5)' : 'none',
                paddingLeft: i === 0 ? '5px' : '7px',
              }}
            >
              {msg}
            </div>
          ))}
        </div>
      </div>
    </GlassPanel>
  )
}
