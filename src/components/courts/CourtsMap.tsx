'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Court, Sport } from '@/types'
import CourtPopup from './CourtPopup'

// Fix Leaflet's default marker icon paths for Next.js bundling.
// The default icon URLs are resolved relative to the bundled JS, which breaks
// in Next.js, so point them at the leaflet CDN images instead.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
  ._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

interface CourtsMapProps {
  courts: Court[]
}

// Default center: New York City
const DEFAULT_CENTER: [number, number] = [40.7128, -74.006]

type SportFilter = 'all' | Sport

export default function CourtsMap({ courts }: CourtsMapProps) {
  const [center, setCenter] = useState<[number, number]>(DEFAULT_CENTER)
  const [sportFilter, setSportFilter] = useState<SportFilter>('all')

  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCenter([position.coords.latitude, position.coords.longitude])
      },
      () => {
        // On error or denial, keep the default center without surfacing an error.
      }
    )
  }, [])

  const filteredCourts =
    sportFilter === 'all'
      ? courts
      : courts.filter((court) => court.sports.includes(sportFilter))

  const filterOptions: { label: string; value: SportFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Tennis', value: 'tennis' },
    { label: 'Pickleball', value: 'pickleball' },
  ]

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {filterOptions.map(({ label, value }) => {
          const isActive = sportFilter === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => setSportFilter(value)}
              className={
                isActive
                  ? 'rounded-full bg-green-600 px-4 py-2 text-sm font-medium text-white'
                  : 'rounded-full border border-green-600 px-4 py-2 text-sm font-medium text-green-600 hover:bg-green-50'
              }
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="h-[70vh] w-full overflow-hidden rounded-lg">
        <MapContainer
          center={center}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {filteredCourts.map((court) => (
            <Marker key={court.id} position={[court.latitude, court.longitude]}>
              <Popup>
                <CourtPopup court={court} />
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
