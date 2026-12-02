import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import { PRIMARY_CITIES } from '../../data/uzbekistan-cities'
import { baseIconSVG } from '../icons/baseIcon'
import { useAppStore } from '../../store/useAppStore'

interface Props { map: maplibregl.Map }

export function CityLayer({ map }: Props) {
  const selectedCityId = useAppStore(s => s.selectedCityId)
  const selectCity = useAppStore(s => s.selectCity)

  useEffect(() => {
    const markers: maplibregl.Marker[] = []

    PRIMARY_CITIES.forEach(city => {
      const wrapper = document.createElement('div')
      wrapper.innerHTML = baseIconSVG(false)
      const el = wrapper.firstElementChild as HTMLElement
      el.style.cursor = 'pointer'
      el.dataset.cityId = city.id

      el.addEventListener('click', () => selectCity(city.id))
      el.addEventListener('mouseenter', () => {
        const tip = document.getElementById('city-tooltip')
        if (tip) {
          tip.textContent = `${city.name} · ${city.bases} база`
          tip.style.display = 'block'
        }
      })
      el.addEventListener('mouseleave', () => {
        const tip = document.getElementById('city-tooltip')
        if (tip) tip.style.display = 'none'
      })

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([city.lon, city.lat])
        .addTo(map)
      markers.push(marker)
    })

    return () => {
      markers.forEach(m => m.remove())
    }
  }, [map, selectCity])

  // Update selected state without recreating markers
  useEffect(() => {
    document.querySelectorAll<HTMLElement>('[data-city-id]').forEach(el => {
      const isSelected = el.dataset.cityId === selectedCityId
      el.innerHTML = baseIconSVG(isSelected)
    })
  }, [selectedCityId])

  return null
}
