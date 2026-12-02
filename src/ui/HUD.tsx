import { useAppStore } from '../store/useAppStore'
import { HeaderBar } from './panels/HeaderBar'
import { SidebarLeft } from './panels/SidebarLeft'
import { SidebarRight } from './panels/SidebarRight'
import { BottomBar } from './panels/BottomBar'
import { RegionDetailPanel } from './panels/RegionDetailPanel'
import { useEventSimulator } from './hooks/useEventSimulator'
import { useScenarioAutoAdvance } from './hooks/useScenarioAutoAdvance'
import { ScenarioPanel } from './scenario/ScenarioPanel'
import { ScenarioNavBar } from './scenario/ScenarioNavBar'
import { SituationalOverlay } from './scenario/SituationalOverlay'
import { MapControls } from './controls/MapControls'

function LiveHUD() {
  useEventSimulator()
  return (
    <>
      <SidebarLeft />
      <SidebarRight />
      <RegionDetailPanel />
      <BottomBar />
    </>
  )
}

export function HUD() {
  useScenarioAutoAdvance()
  const scenarioMode = useAppStore((s) => s.scenarioMode)

  return (
    <>
      <HeaderBar />
      <MapControls />
      {scenarioMode ? (
        <>
          <ScenarioPanel />
          <ScenarioNavBar />
          <SituationalOverlay />
        </>
      ) : (
        <LiveHUD />
      )}
    </>
  )
}
