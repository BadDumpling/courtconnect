'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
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

// A distinct blue "you are here" marker icon (the standard green/blue Leaflet
// markers all look alike, so this uses the well-known blue marker asset to
// visually separate the user's location from court pins).
const USER_LOCATION_ICON = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  iconRetinaUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

interface CourtsMapProps {
  courts: Court[]
}

// Default center: New York City
const DEFAULT_CENTER: [number, number] = [40.7128, -74.006]

type SportFilter = 'all' | Sport

// Helper component: imperatively recenters the map when the center changes
// (e.g. after the user's geolocation resolves).
function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center)
  }, [center, map])
  return null
}

export default function CourtsMap({ courts }: CourtsMapProps) {
  const [center, setCenter] = useState<[number, number]>(DEFAULT_CENTER)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  )
  const [sportFilter, setSportFilter] = useState<SportFilter>('all')

  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ]
        setCenter(coords)
        setUserLocation(coords)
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
      <div className="mb-4 flex flex-wrap items-center gap-2">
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

        <span className="ml-auto text-sm text-gray-500">
          {filteredCourts.length} court
          {filteredCourts.length === 1 ? '' : 's'}
          {userLocation ? ' · showing your location' : ''}
        </span>
      </div>

      <div className="h-[70vh] w-full overflow-hidden rounded-lg">
        <MapContainer
          center={center}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
        >
          <RecenterMap center={center} />
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {/* The user's current location */}
          {userLocation && (
            <Marker position={userLocation} icon={USER_LOCATION_ICON}>
              <Popup>
                <strong className="text-sm">You are here</strong>
              </Popup>
            </Marker>
          )}

          {/* Court markers */}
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
