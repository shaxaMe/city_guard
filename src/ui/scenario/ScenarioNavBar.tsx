import { motion } from 'framer-motion'
import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from '../../store/useAppStore'
import { SCENARIO_CONFIGS, SCENARIO_ORDER } from '../../data/scenarios'
import { GlassPanel } from '../widgets/GlassPanel'
import type { ScenarioId } from '../../types'

export function ScenarioNavBar() {
  const { currentScenarioId, scenarioProgress, isAutoAdvancing, goToScenario, nextScenario, prevScenario, setAutoAdvancing } =
    useAppStore(
      useShallow((s) => ({
        currentScenarioId: s.currentScenarioId,
        scenarioProgress: s.scenarioProgress,
        isAutoAdvancing: s.isAutoAdvancing,
        goToScenario: s.goToScenario,
        nextScenario: s.nextScenario,
        prevScenario: s.prevScenario,
        setAutoAdvancing: s.setAutoAdvancing,
      }))
    )

  const currentIdx = SCENARIO_ORDER.indexOf(currentScenarioId)
  const config = SCENARIO_CONFIGS[currentScenarioId]

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '12px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 100,
        pointerEvents: 'auto',
      }}
    >
      <GlassPanel
        style={{
          padding: '10px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          minWidth: '400px',
        }}
      >
        {/* Scenario title */}
        <div
          style={{
            color: 'rgba(0,212,255,0.7)',
            fontSize: '9px',
            letterSpacing: '0.14em',
            fontWeight: 600,
          }}
        >
          {config.titleRu.toUpperCase()}
        </div>

        {/* Navigation row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Prev */}
          <button
            onClick={prevScenario}
            disabled={currentIdx === 0}
            style={{
              background: 'none',
              border: '1px solid rgba(0,212,255,0.3)',
              borderRadius: '4px',
              color: currentIdx === 0 ? 'rgba(0,212,255,0.2)' : '#00d4ff',
              cursor: currentIdx === 0 ? 'default' : 'pointer',
              padding: '4px 10px',
              fontSize: '12px',
              lineHeight: 1,
            }}
          >
            ‹
          </button>

          {/* Dots */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {SCENARIO_ORDER.map((id: ScenarioId, i: number) => {
              const isActive = id === currentScenarioId
              const isDone = i < currentIdx

              return (
                <div key={id} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <motion.div
                    onClick={() => goToScenario(id)}
                    whileHover={{ scale: 1.3 }}
                    style={{
                      width: isActive ? '24px' : '8px',
                      height: '8px',
                      borderRadius: '4px',
                      background: isActive ? '#00d4ff' : isDone ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.15)',
                      cursor: 'pointer',
                      boxShadow: isActive ? '0 0 8px rgba(0,212,255,0.6)' : 'none',
                      transition: 'width 0.3s, background 0.3s',
                    }}
                  />
                  {/* Progress line under active dot */}
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-4px',
                        left: 0,
                        height: '2px',
                        width: '24px',
                        background: 'rgba(0,212,255,0.2)',
                        borderRadius: '1px',
                        overflow: 'hidden',
                      }}
                    >
                      <motion.div
                        style={{
                          height: '100%',
                          background: '#00d4ff',
                          borderRadius: '1px',
                          width: `${scenarioProgress * 100}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Next */}
          <button
            onClick={nextScenario}
            disabled={currentIdx === SCENARIO_ORDER.length - 1}
            style={{
              background: 'none',
              border: '1px solid rgba(0,212,255,0.3)',
              borderRadius: '4px',
              color: currentIdx === SCENARIO_ORDER.length - 1 ? 'rgba(0,212,255,0.2)' : '#00d4ff',
              cursor: currentIdx === SCENARIO_ORDER.length - 1 ? 'default' : 'pointer',
              padding: '4px 10px',
              fontSize: '12px',
              lineHeight: 1,
            }}
          >
            ›
          </button>

          {/* Auto toggle */}
          <button
            onClick={() => setAutoAdvancing(!isAutoAdvancing)}
            style={{
              background: isAutoAdvancing ? 'rgba(0,212,255,0.15)' : 'none',
              border: `1px solid ${isAutoAdvancing ? 'rgba(0,212,255,0.5)' : 'rgba(0,212,255,0.2)'}`,
              borderRadius: '4px',
              color: isAutoAdvancing ? '#00d4ff' : 'rgba(0,212,255,0.4)',
              cursor: 'pointer',
              padding: '3px 8px',
              fontSize: '8px',
              letterSpacing: '0.1em',
              fontWeight: 700,
            }}
          >
            AUTO
          </button>
        </div>
      </GlassPanel>
    </div>
  )
}
