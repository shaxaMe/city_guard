import type { AIEventType } from '../../types'

interface Props {
  type: AIEventType
  size?: number
  color?: string
}

export function EventTypeIcon({ type, size = 14, color = '#c8dce8' }: Props) {
  const s = size
  const c = color

  switch (type) {
    case 'fight_detected':
      return (
        <svg width={s} height={s} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Crossed batons */}
          <line x1="2" y1="2" x2="12" y2="12" stroke={c} strokeWidth="2" strokeLinecap="round"/>
          <line x1="12" y1="2" x2="2" y2="12" stroke={c} strokeWidth="2" strokeLinecap="round"/>
          <circle cx="7" cy="7" r="2" fill="none" stroke={c} strokeWidth="1"/>
        </svg>
      )
    case 'crowd_anomaly':
      return (
        <svg width={s} height={s} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* 3 person silhouettes */}
          <circle cx="4" cy="4" r="1.5" fill={c}/>
          <path d="M2 10 Q2 7 4 7 Q6 7 6 10" stroke={c} strokeWidth="1.2" fill="none" strokeLinecap="round"/>
          <circle cx="10" cy="4" r="1.5" fill={c}/>
          <path d="M8 10 Q8 7 10 7 Q12 7 12 10" stroke={c} strokeWidth="1.2" fill="none" strokeLinecap="round"/>
          <circle cx="7" cy="3" r="1.3" fill={c} opacity="0.7"/>
          <path d="M5.5 10 Q5.5 7.5 7 7.5 Q8.5 7.5 8.5 10" stroke={c} strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.7"/>
        </svg>
      )
    case 'abandoned_object':
      return (
        <svg width={s} height={s} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Box with warning mark */}
          <rect x="2" y="4" width="10" height="8" rx="1" stroke={c} strokeWidth="1.3"/>
          <line x1="2" y1="7" x2="12" y2="7" stroke={c} strokeWidth="1" opacity="0.5"/>
          <line x1="7" y1="4" x2="7" y2="12" stroke={c} strokeWidth="1" opacity="0.5"/>
          <line x1="4" y1="2" x2="10" y2="2" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      )
    case 'unauthorized_gathering':
      return (
        <svg width={s} height={s} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Prohibition circle */}
          <circle cx="7" cy="7" r="5.5" stroke={c} strokeWidth="1.5"/>
          <line x1="3.1" y1="3.1" x2="10.9" y2="10.9" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      )
    case 'suspicious_vehicle':
      return (
        <svg width={s} height={s} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Car top-view */}
          <rect x="2" y="4" width="10" height="6" rx="1.5" stroke={c} strokeWidth="1.3"/>
          <rect x="3.5" y="5" width="7" height="3" rx="0.5" fill={c} opacity="0.3"/>
          <circle cx="4" cy="11" r="1.2" fill={c}/>
          <circle cx="10" cy="11" r="1.2" fill={c}/>
          <circle cx="4" cy="3" r="1.2" fill={c}/>
          <circle cx="10" cy="3" r="1.2" fill={c}/>
        </svg>
      )
    case 'perimeter_breach':
      return (
        <svg width={s} height={s} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Broken perimeter line */}
          <polyline points="1,7 4,4 7,7 10,4 13,7" stroke={c} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          <line x1="1" y1="10" x2="5" y2="10" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
          <line x1="9" y1="10" x2="13" y2="10" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
        </svg>
      )
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="7" cy="7" r="5.5" stroke={c} strokeWidth="1.5"/>
          <line x1="7" y1="5" x2="7" y2="8" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="7" cy="10" r="0.8" fill={c}/>
        </svg>
      )
  }
}
