import type { ReactNode, CSSProperties } from 'react'

interface GlassPanelProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function GlassPanel({ children, className = '', style }: GlassPanelProps) {
  return (
    <div
      className={className}
      style={{
        background: 'rgba(6,12,28,0.80)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(0,212,255,0.18)',
        borderRadius: '8px',
        boxShadow: '0 0 24px rgba(0,212,255,0.06), inset 0 1px 0 rgba(0,212,255,0.08)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
