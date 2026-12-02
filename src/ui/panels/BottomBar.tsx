import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from '../../store/useAppStore'
import { GlassPanel } from '../widgets/GlassPanel'

interface StatItemProps {
  value: string | number
  label: string
  color?: string
}

function StatItem({ value, label, color = '#00d4ff' }: StatItemProps) {
  return (
    <div style={{ textAlign: 'center', padding: '0 20px' }}>
      <div style={{ color, fontSize: '20px', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 }}>
        {typeof value === 'number' ? value.toLocaleString('ru-RU') : value}
      </div>
      <div style={{ color: 'rgba(200,220,240,0.45)', fontSize: '8px', letterSpacing: '0.12em', marginTop: '3px' }}>
        {label}
      </div>
    </div>
  )
}

function Divider() {
  return (
    <div style={{ width: '1px', height: '30px', background: 'rgba(0,212,255,0.12)', flexShrink: 0 }} />
  )
}

export function BottomBar() {
  const { totalHoursThisYear, totalActiveDrones, todayIncidents, events } = useAppStore(
    useShallow((s) => ({
      totalHoursThisYear: s.totalHoursThisYear,
      totalActiveDrones: s.totalActiveDrones,
      todayIncidents: s.todayIncidents,
      events: s.events,
    }))
  )

  const criticalCount = events.filter((e) => e.severity === 'critical' && e.status === 'active').length

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '56px',
        zIndex: 100,
        padding: '0 16px 8px',
        pointerEvents: 'auto',
      }}
    >
      <GlassPanel
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px 8px 0 0',
          gap: '0',
          position: 'relative',
        }}
      >
        {/* Left label */}
        <div
          style={{
            position: 'absolute',
            left: '16px',
            color: 'rgba(0,212,255,0.4)',
            fontSize: '8px',
            letterSpacing: '0.15em',
          }}
        >
          ОПЕРАТИВНЫЙ ЦЕНТР · МВД УЗБ
        </div>

        <StatItem value={208} label="БАЗ ДРОНОВ" />
        <Divider />
        <StatItem value={177} label="РАЙОНОВ ОХВАТА" />
        <Divider />
        <StatItem value={totalHoursThisYear.toLocaleString('ru-RU')} label="ЧАС/ГОД" color="#00ff88" />
        <Divider />
        <StatItem value={totalActiveDrones} label="АКТИВНЫХ ДРОНОВ" color="#00d4ff" />
        <Divider />
        <StatItem value={todayIncidents} label="ИНЦИДЕНТОВ СЕГОДНЯ" color={todayIncidents > 5 ? '#ff8800' : '#00d4ff'} />
        <Divider />
        <StatItem value={criticalCount} label="КРИТИЧЕСКИХ" color={criticalCount > 0 ? '#ff3366' : 'rgba(200,220,240,0.3)'} />

        {/* Right label */}
        <div
          style={{
            position: 'absolute',
            right: '16px',
            color: 'rgba(0,212,255,0.4)',
            fontSize: '8px',
            letterSpacing: '0.15em',
          }}
        >
          DJI DOCK 3 · MATRICE 4TD
        </div>
      </GlassPanel>
    </div>
  )
}
