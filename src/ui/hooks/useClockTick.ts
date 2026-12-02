import { useState, useEffect } from 'react'

export function useClockTick() {
  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const hh = String(time.getHours()).padStart(2, '0')
  const mm = String(time.getMinutes()).padStart(2, '0')
  const ss = String(time.getSeconds()).padStart(2, '0')
  const date = time.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })

  return { timeStr: `${hh}:${mm}:${ss}`, dateStr: date }
}
