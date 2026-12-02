import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from '../../store/useAppStore'

export function ScenarioModeToggle() {
  const { scenarioMode, setScenarioMode } = useAppStore(
    useShallow((s) => ({ scenarioMode: s.scenarioMode, setScenarioMode: s.setScenarioMode }))
  )

  return (
    <button
      onClick={() => setScenarioMode(!scenarioMode)}
      style={{
        background: scenarioMode ? 'rgba(0,212,255,0.15)' : 'rgba(0,0,0,0.3)',
        border: `1px solid ${scenarioMode ? 'rgba(0,212,255,0.5)' : 'rgba(0,212,255,0.2)'}`,
        borderRadius: '5px',
        color: scenarioMode ? '#00d4ff' : 'rgba(0,212,255,0.5)',
        cursor: 'pointer',
        padding: '5px 12px',
        fontSize: '9px',
        letterSpacing: '0.1em',
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.2s',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: scenarioMode ? '#00d4ff' : 'rgba(0,212,255,0.3)',
          boxShadow: scenarioMode ? '0 0 6px #00d4ff' : 'none',
          display: 'inline-block',
        }}
      />
      {scenarioMode ? 'DEMO MODE' : 'LIVE MODE'}
    </button>
  )
}
