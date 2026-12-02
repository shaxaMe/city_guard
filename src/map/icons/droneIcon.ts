import type { DroneStatus } from '../../types'

const STATUS: Record<DroneStatus, { body: string; arm: string; rotor: string }> = {
  patrolling: { body: '#0d2e1a', arm: '#00aa55', rotor: '#00ee77' },
  responding: { body: '#2e0d0d', arm: '#cc2222', rotor: '#ff4444' },
  charging:   { body: '#2a2200', arm: '#aa8800', rotor: '#ddbb00' },
  returning:  { body: '#0d1a2e', arm: '#1155aa', rotor: '#2288dd' },
  offline:    { body: '#1a1a1a', arm: '#444444', rotor: '#666666' },
}

export function droneIconSVG(status: DroneStatus): string {
  const { body, arm, rotor } = STATUS[status] ?? STATUS.offline
  return `<svg width="26" height="26" viewBox="0 0 26 26" xmlns="http://www.w3.org/2000/svg" style="display:block;overflow:visible">
  <!-- Arms -->
  <line x1="13" y1="13" x2="5"  y2="5"  stroke="${arm}" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="13" y1="13" x2="21" y2="5"  stroke="${arm}" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="13" y1="13" x2="5"  y2="21" stroke="${arm}" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="13" y1="13" x2="21" y2="21" stroke="${arm}" stroke-width="1.8" stroke-linecap="round"/>
  <!-- Rotors -->
  <circle cx="5"  cy="5"  r="3.5" fill="${body}" stroke="${rotor}" stroke-width="1.2"/>
  <circle cx="21" cy="5"  r="3.5" fill="${body}" stroke="${rotor}" stroke-width="1.2"/>
  <circle cx="5"  cy="21" r="3.5" fill="${body}" stroke="${rotor}" stroke-width="1.2"/>
  <circle cx="21" cy="21" r="3.5" fill="${body}" stroke="${rotor}" stroke-width="1.2"/>
  <!-- Body -->
  <rect x="10" y="10" width="6" height="6" rx="1.5" fill="${arm}" stroke="${rotor}" stroke-width="1"/>
  <!-- Center LED -->
  <circle cx="13" cy="13" r="1.5" fill="${rotor}" opacity="0.9"/>
</svg>`
}
