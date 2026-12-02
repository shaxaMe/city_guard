import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from '../../store/useAppStore'
import { SCENARIO_CONFIGS, SCENARIO_ORDER } from '../../data/scenarios'
import { GlassPanel } from '../widgets/GlassPanel'
import { MockEventCard } from './MockEventCard'

export function ScenarioPanel() {
  const { currentScenarioId, events } = useAppStore(
    useShallow((s) => ({ currentScenarioId: s.currentScenarioId, events: s.events }))
  )
  const [liveText, setLiveText] = useState('Мониторинг активен')
  useEffect(() => {
    const t = setInterval(() => {
      const active = events.filter((e) => e.status === 'active')
      setLiveText(active.length > 0 ? `${active[0].cityName}: ${active[0].description}` : 'Мониторинг активен')
    }, 1000)
    return () => clearInterval(t)
  }, [events])

  const config = SCENARIO_CONFIGS[currentScenarioId]
  const idx = SCENARIO_ORDER.indexOf(currentScenarioId)
  const total = SCENARIO_ORDER.length

  const isBgAccent = currentScenarioId === 'scenario_detention' ? 'rgba(255,56,80,0.06)' : 'rgba(0,212,255,0.04)'

  return (
    <GlassPanel
      style={{
        position: 'fixed',
        top: '64px',
        right: '12px',
        width: '260px',
        maxHeight: 'calc(100vh - 120px)',
        overflowY: 'auto',
        padding: '14px',
        background: `rgba(6,12,28,0.88)`,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        zIndex: 50,
        pointerEvents: 'none',
      }}
    >
      {/* Scenario number badge + segments */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              background: isBgAccent,
              border: '1px solid rgba(0,212,255,0.3)',
              borderRadius: '4px',
              padding: '2px 7px',
              color: '#00d4ff',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              flexShrink: 0,
            }}
          >
            ШАГ {idx + 1} / {total}
          </div>
          <div style={{ color: 'rgba(0,212,255,0.4)', fontSize: '8px', letterSpacing: '0.12em' }}>
            {config.titleEn.toUpperCase()}
          </div>
        </div>
        {/* Step segments */}
        <div style={{ display: 'flex', gap: '2px' }}>
          {SCENARIO_ORDER.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: '3px',
                borderRadius: '2px',
                background: i <= idx ? '#00d4ff' : '#1a2744',
                transition: 'background 0.3s ease',
              }}
            />
          ))}
        </div>
      </div>

      {/* СЕЙЧАС live status */}
      <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-start', borderTop: '1px solid rgba(0,212,255,0.08)', paddingTop: '8px' }}>
        <span style={{ color: '#00ff88', fontSize: '8px', fontWeight: 700, letterSpacing: '0.12em', flexShrink: 0, marginTop: '1px' }}>СЕЙЧАС:</span>
        <span style={{ color: 'rgba(200,220,240,0.6)', fontSize: '8px', lineHeight: 1.4 }}>{liveText}</span>
      </div>

      {/* Title */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScenarioId + '-title'}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.3 }}
          style={{
            color: '#e8f4f8',
            fontSize: '13px',
            fontWeight: 700,
            letterSpacing: '0.04em',
            lineHeight: 1.3,
            borderBottom: '1px solid rgba(0,212,255,0.12)',
            paddingBottom: '10px',
          }}
        >
          {config.titleRu}
        </motion.div>
      </AnimatePresence>

      {/* Narrative lines */}
      <AnimatePresence mode="wait">
        <div key={currentScenarioId + '-lines'} style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          {config.narrativeLines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.35, duration: 0.4 }}
              style={{
                display: 'flex',
                gap: '7px',
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  background: '#00d4ff',
                  marginTop: '5px',
                  flexShrink: 0,
                  opacity: 0.7,
                }}
              />
              <span
                style={{
                  color: 'rgba(200,220,240,0.78)',
                  fontSize: '11px',
                  lineHeight: 1.5,
                }}
              >
                {line}
              </span>
            </motion.div>
          ))}
        </div>
      </AnimatePresence>

      {/* Event card */}
      {
      config.eventCardMock && (
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScenarioId + '-card'}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          >
            <MockEventCard card={config.eventCardMock} />
          </motion.div>
        </AnimatePresence>
      )}
    </GlassPanel>
  )
}
