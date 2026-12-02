import { useState, useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useClockTick } from '../hooks/useClockTick'
import { useAppStore } from '../../store/useAppStore'
import { GlassPanel } from '../widgets/GlassPanel'
import { ScenarioModeToggle } from '../scenario/ScenarioModeToggle'

export function HeaderBar() {
  const { timeStr, dateStr } = useClockTick()
  const { systemOnline, totalActiveDrones, scenarioMode } = useAppStore(
    useShallow((s) => ({ systemOnline: s.systemOnline, totalActiveDrones: s.totalActiveDrones, scenarioMode: s.scenarioMode }))
  )
  const [blink, setBlink] = useState(true)
  useEffect(() => {
    if (!scenarioMode) return
    const t = setInterval(() => setBlink((b) => !b), 900)
    return () => clearInterval(t)
  }, [scenarioMode])

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '52px',
        zIndex: 100,
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        pointerEvents: 'auto',
      }}
    >
      <GlassPanel
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          padding: '0 20px',
          gap: '16px',
          borderRadius: '0 0 8px 8px',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #0d2a4a, #0a1f3a)',
              border: '1px solid #1e6ea0',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="18" height="20" viewBox="0 0 22 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M11 1 L21 5 L21 13 C21 18 11 23 11 23 C11 23 1 18 1 13 L1 5 Z" fill="#0d2a4a" stroke="#1e9ed0" strokeWidth="1.5"/>
              <line x1="11" y1="7" x2="11" y2="14" stroke="#c8dce8" strokeWidth="2" strokeLinecap="round"/>
              <line x1="8" y1="10" x2="14" y2="10" stroke="#c8dce8" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div style={{ color: '#e8f4f8', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1 }}>
              ОХРАНА ПРАВОПОРЯДКА
            </div>
            <div style={{ color: 'rgba(0,212,255,0.6)', fontSize: '9px', letterSpacing: '0.12em', marginTop: '2px' }}>
              МВД РЕСПУБЛИКИ УЗБЕКИСТАН · СИСТЕМА МОНИТОРИНГА
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ flex: 1 }} />

        {/* Stats */}
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#00ff88', fontSize: '14px', fontWeight: 700 }}>{totalActiveDrones}</div>
            <div style={{ color: 'rgba(200,220,240,0.4)', fontSize: '8px', letterSpacing: '0.1em' }}>АКТИВНЫХ</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#00d4ff', fontSize: '14px', fontWeight: 700 }}>208</div>
            <div style={{ color: 'rgba(200,220,240,0.4)', fontSize: '8px', letterSpacing: '0.1em' }}>БАЗ</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#00d4ff', fontSize: '14px', fontWeight: 700 }}>177</div>
            <div style={{ color: 'rgba(200,220,240,0.4)', fontSize: '8px', letterSpacing: '0.1em' }}>РАЙОНОВ</div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '30px', background: 'rgba(0,212,255,0.15)', margin: '0 8px' }} />

        {/* Demo badge */}
        {scenarioMode && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
            <span style={{ color: '#ff8800', fontSize: '9px', fontWeight: 700, letterSpacing: '0.12em', opacity: blink ? 1 : 0.25, transition: 'opacity 0.1s' }}>
              ● ДЕМО РЕЖИМ
            </span>
          </div>
        )}

        {/* Demo mode toggle */}
        <ScenarioModeToggle />

        {/* Divider */}
        <div style={{ width: '1px', height: '30px', background: 'rgba(0,212,255,0.15)', margin: '0 8px' }} />

        {/* System status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: systemOnline ? '#00ff88' : '#ff3366',
              boxShadow: `0 0 8px ${systemOnline ? '#00ff88' : '#ff3366'}`,
              animation: 'pulse 2s infinite',
            }}
          />
          <span style={{ color: systemOnline ? '#00ff88' : '#ff3366', fontSize: '10px', letterSpacing: '0.08em', fontWeight: 600 }}>
            {systemOnline ? 'СИСТЕМА ОНЛАЙН' : 'СИСТЕМА ОФЛАЙН'}
          </span>
        </div>

        {/* Clock */}
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ color: '#00d4ff', fontSize: '15px', fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1 }}>
            {timeStr}
          </div>
          <div style={{ color: 'rgba(200,220,240,0.4)', fontSize: '9px', letterSpacing: '0.08em', marginTop: '2px' }}>
            {dateStr}
          </div>
        </div>
      </GlassPanel>
    </div>
  )
}
