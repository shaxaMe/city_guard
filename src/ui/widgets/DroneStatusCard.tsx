import type { Drone } from '../../types'
import { DRONE_STATUS_COLORS } from '../../utils/colorPalette'

const STATUS_LABEL: Record<Drone['status'], string> = {
  patrolling: 'ПАТРУЛ',
  responding: 'ОТКЛИК',
  charging: 'ЗАРЯД',
  offline: 'ОФЛАЙН',
  returning: 'ВОЗВРАТ',
}

interface DroneStatusCardProps {
  drone: Drone
}

export function DroneStatusCard({ drone }: DroneStatusCardProps) {
  const statusColor = DRONE_STATUS_COLORS[drone.status]
  const batteryColor = drone.batteryPct > 50 ? '#00ff88' : drone.batteryPct > 20 ? '#ffcc00' : '#ff3366'

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '5px 8px',
        borderRadius: '4px',
        background: 'rgba(0,212,255,0.03)',
        borderBottom: '1px solid rgba(0,212,255,0.06)',
        marginBottom: '2px',
      }}
    >
      {/* Status dot */}
      <div
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: statusColor,
          boxShadow: `0 0 6px ${statusColor}`,
          flexShrink: 0,
        }}
      />

      {/* ID */}
      <span style={{ color: '#00d4ff', fontSize: '10px', letterSpacing: '0.05em', flex: '0 0 60px' }}>
        {drone.id.replace('drone-', 'UAV-').padEnd(6)}
      </span>

      {/* Status label */}
      <span style={{ color: statusColor, fontSize: '9px', letterSpacing: '0.08em', flex: '0 0 55px', fontWeight: 600 }}>
        {STATUS_LABEL[drone.status]}
      </span>

      {/* Battery */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '4px' }}>
        <div
          style={{
            flex: 1,
            height: '4px',
            background: 'rgba(255,255,255,0.08)',
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${drone.batteryPct}%`,
              height: '100%',
              background: batteryColor,
              borderRadius: '2px',
              transition: 'width 0.5s ease',
            }}
          />
        </div>
        <span style={{ color: 'rgba(200,220,240,0.4)', fontSize: '9px', flexShrink: 0 }}>
          {drone.batteryPct}%
        </span>
      </div>
    </div>
  )
}
