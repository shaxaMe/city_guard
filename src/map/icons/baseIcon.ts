export function baseIconSVG(selected = false): string {
  const accent = selected ? '#00ccee' : '#2288bb'
  const glow = selected ? '#00ccee' : '#1a6a99'
  const size = selected ? 34 : 28
  return `<svg width="${size}" height="${size}" viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg" style="display:block;overflow:visible;filter:drop-shadow(0 0 ${selected ? 4 : 2}px ${glow})">
  <!-- Outer hexagon -->
  <polygon points="17,2 29,9 29,25 17,32 5,25 5,9"
    fill="#071a2e" stroke="${accent}" stroke-width="${selected ? 1.8 : 1.3}"/>
  <!-- Inner ring -->
  <circle cx="17" cy="17" r="7" fill="none" stroke="${accent}" stroke-width="1" opacity="0.6"/>
  <!-- Cross-hair lines -->
  <line x1="17" y1="12" x2="17" y2="22" stroke="${accent}" stroke-width="0.9" opacity="0.7"/>
  <line x1="12" y1="17" x2="22" y2="17" stroke="${accent}" stroke-width="0.9" opacity="0.7"/>
  <!-- Center dot -->
  <circle cx="17" cy="17" r="2.2" fill="${accent}" opacity="${selected ? 1 : 0.8}"/>
</svg>`
}
