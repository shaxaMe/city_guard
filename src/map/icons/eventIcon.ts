import type { SeverityLevel } from '../../types'

const SEV: Record<SeverityLevel, { fill: string; stroke: string; glow: string }> = {
  critical: { fill: '#7a0010', stroke: '#dd1133', glow: '#ff0033' },
  high:     { fill: '#6a3000', stroke: '#cc5500', glow: '#ff7700' },
  medium:   { fill: '#5a4800', stroke: '#bb9900', glow: '#ddbb00' },
  low:      { fill: '#002855', stroke: '#0066bb', glow: '#0088dd' },
}

export function eventIconSVG(severity: SeverityLevel): string {
  const { fill, stroke, glow } = SEV[severity] ?? SEV.low
  return `<svg width="24" height="28" viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg" style="display:block;overflow:visible;filter:drop-shadow(0 0 3px ${glow})">
  <!-- Shield body -->
  <path d="M12 1.5 L22 5.5 L22 14 C22 19.5 12 26 12 26 C12 26 2 19.5 2 14 L2 5.5 Z"
    fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
  <!-- Inner shield line -->
  <path d="M12 4.5 L19.5 7.5 L19.5 14 C19.5 18 12 23 12 23"
    fill="none" stroke="${stroke}" stroke-width="0.6" opacity="0.5"/>
  <!-- Warning symbol -->
  <line x1="12" y1="10" x2="12" y2="17" stroke="rgba(255,255,255,0.85)" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="12" cy="20.5" r="1.4" fill="rgba(255,255,255,0.85)"/>
</svg>`
}
