import type { SeverityLevel } from '../../types'
import { SEVERITY_COLORS, SEVERITY_BG } from '../../utils/colorPalette'

const SEVERITY_LABELS: Record<SeverityLevel, string> = {
  critical: 'КРИТ',
  high: 'ВЫСОК',
  medium: 'СРЕДН',
  low: 'НИЗК',
}

interface AlertBadgeProps {
  severity: SeverityLevel
  size?: 'sm' | 'md'
}

export function AlertBadge({ severity, size = 'sm' }: AlertBadgeProps) {
  const color = SEVERITY_COLORS[severity]
  const bg = SEVERITY_BG[severity]
  const fontSize = size === 'sm' ? '9px' : '11px'
  const padding = size === 'sm' ? '2px 5px' : '3px 8px'

  return (
    <span
      style={{
        display: 'inline-block',
        background: bg,
        border: `1px solid ${color}`,
        color,
        fontSize,
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 700,
        letterSpacing: '0.08em',
        padding,
        borderRadius: '3px',
        lineHeight: 1,
      }}
    >
      {SEVERITY_LABELS[severity]}
    </span>
  )
}
