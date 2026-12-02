import { MapScene } from './map/MapScene'
import { HUD } from './ui/HUD'

function App() {
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#060b14', overflow: 'hidden' }}>
      <MapScene />
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 10 }}>
        <HUD />
      </div>
    </div>
  )
}

export default App
