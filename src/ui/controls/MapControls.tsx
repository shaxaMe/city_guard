import { useAppStore } from '../../store/useAppStore'
import { useMap } from '../../map/MapContext'

export function MapControls() {
  const mapStyle = useAppStore(s => s.mapStyle)
  const mapIs3D = useAppStore(s => s.mapIs3D)
  const setMapStyle = useAppStore(s => s.setMapStyle)
  const setMapIs3D = useAppStore(s => s.setMapIs3D)
  const scenarioMode = useAppStore(s => s.scenarioMode)
  const cinematicFollow = useAppStore(s => s.cinematicFollow)
  const setCinematicFollow = useAppStore(s => s.setCinematicFollow)
  const map = useMap()

  const btn = (active: boolean) => ({
    padding: '5px 10px',
    fontSize: 9,
    letterSpacing: '0.1em',
    fontWeight: 700,
    fontFamily: 'monospace',
    cursor: 'pointer',
    border: `1px solid ${active ? '#00aacc' : 'rgba(0,170,204,0.25)'}`,
    background: active ? 'rgba(0,170,204,0.18)' : 'rgba(6,11,20,0.82)',
    color: active ? '#00ccee' : 'rgba(200,220,240,0.6)',
    borderRadius: 3,
    transition: 'all 0.15s',
  } as React.CSSProperties)

  const handleStyleToggle = (style: 'dark' | 'satellite') => {
    setMapStyle(style)
  }

  const handle3DToggle = () => {
    const next = !mapIs3D
    setMapIs3D(next)
    if (!next && map) {
      // Reset bearing to north when going back to 2D
      map.easeTo({ bearing: 0, duration: 600 })
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 68,
        right: 16,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        pointerEvents: 'auto',
      }}
    >
      {/* Style selector */}
      <div
        style={{
          background: 'rgba(6,11,20,0.88)',
          border: '1px solid rgba(0,170,204,0.2)',
          borderRadius: 4,
          padding: '6px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ color: 'rgba(0,170,204,0.5)', fontSize: 8, letterSpacing: '0.12em', marginBottom: 2 }}>
          КАРТА
        </div>
        <button style={btn(mapStyle === 'dark')} onClick={() => handleStyleToggle('dark')}>
          ТЁМНАЯ
        </button>
        <button style={btn(mapStyle === 'satellite')} onClick={() => handleStyleToggle('satellite')}>
          СПУТНИК
        </button>
      </div>

      {/* Cinematic follow — only in demo mode */}
      {scenarioMode && (
        <div
          style={{
            background: 'rgba(6,11,20,0.88)',
            border: `1px solid ${cinematicFollow ? 'rgba(0,212,255,0.5)' : 'rgba(0,170,204,0.2)'}`,
            borderRadius: 4,
            padding: '6px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ color: 'rgba(0,212,255,0.5)', fontSize: 8, letterSpacing: '0.12em', marginBottom: 2 }}>
            ДРОН
          </div>
          <button
            style={{
              ...btn(cinematicFollow),
              color: cinematicFollow ? '#00eeff' : 'rgba(200,220,240,0.6)',
              border: `1px solid ${cinematicFollow ? '#00aacc' : 'rgba(0,170,204,0.25)'}`,
            }}
            onClick={() => setCinematicFollow(!cinematicFollow)}
          >
            {cinematicFollow ? '● СЛЕД' : '○ СЛЕД'}
          </button>
        </div>
      )}

      {/* 3D toggle */}
      <div
        style={{
          background: 'rgba(6,11,20,0.88)',
          border: '1px solid rgba(0,170,204,0.2)',
          borderRadius: 4,
          padding: '6px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ color: 'rgba(0,170,204,0.5)', fontSize: 8, letterSpacing: '0.12em', marginBottom: 2 }}>
          ВИД
        </div>
        <button style={btn(!mapIs3D)} onClick={() => !mapIs3D || handle3DToggle()}>
          2D
        </button>
        <button style={btn(mapIs3D)} onClick={() => mapIs3D || handle3DToggle()}>
          3D
        </button>
      </div>
    </div>
  )
}
