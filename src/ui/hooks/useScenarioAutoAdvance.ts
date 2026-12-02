import { useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from '../../store/useAppStore'
import { SCENARIO_CONFIGS } from '../../data/scenarios'

export function useScenarioAutoAdvance() {
  const { scenarioMode, isAutoAdvancing, currentScenarioId, setScenarioProgress, nextScenario } =
    useAppStore(
      useShallow((s) => ({
        scenarioMode: s.scenarioMode,
        isAutoAdvancing: s.isAutoAdvancing,
        currentScenarioId: s.currentScenarioId,
        setScenarioProgress: s.setScenarioProgress,
        nextScenario: s.nextScenario,
      }))
    )

  useEffect(() => {
    if (!scenarioMode || !isAutoAdvancing) return

    const config = SCENARIO_CONFIGS[currentScenarioId]
    const duration = config.durationSeconds
    const interval = 100 // ms
    const step = interval / (duration * 1000)

    let progress = 0
    const id = setInterval(() => {
      progress += step
      if (progress >= 1) {
        progress = 0
        setScenarioProgress(0)
        nextScenario()
      } else {
        setScenarioProgress(progress)
      }
    }, interval)

    return () => clearInterval(id)
  }, [scenarioMode, isAutoAdvancing, currentScenarioId, setScenarioProgress, nextScenario])
}
