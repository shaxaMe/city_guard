export const PALETTE = {
  background: '#0a0e17',
  cyan: '#00d4ff',
  cyanDim: 'rgba(0,212,255,0.3)',
  cyanGlow: 'rgba(0,212,255,0.6)',
  green: '#00ff88',
  orange: '#ff8800',
  red: '#ff3366',
  yellow: '#ffcc00',
  white: '#e8f4f8',
  glassBg: 'rgba(8,16,36,0.75)',
  glassBorder: 'rgba(0,212,255,0.18)',
} as const

export const SEVERITY_COLORS: Record<string, string> = {
  critical: '#ff3366',
  high: '#ff8800',
  medium: '#ffcc00',
  low: '#00d4ff',
}

export const SEVERITY_BG: Record<string, string> = {
  critical: 'rgba(255,51,102,0.15)',
  high: 'rgba(255,136,0,0.15)',
  medium: 'rgba(255,204,0,0.15)',
  low: 'rgba(0,212,255,0.1)',
}

export const DRONE_STATUS_COLORS: Record<string, string> = {
  patrolling: '#00ff88',
  responding: '#ff3366',
  charging: '#ffcc00',
  offline: '#666',
  returning: '#00d4ff',
}
