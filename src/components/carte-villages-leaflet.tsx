'use client'

import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

const REPERE = L.divIcon({ className: 'repere-village', iconSize: [28, 28], popupAnchor: [0, -12] })

type Village = { id: string; nom: string; latitude: number; longitude: number }

export default function CarteVillagesLeaflet({ villages }: { villages: Village[] }) {
  if (villages.length === 0) return null

  const centre: [number, number] = [
    villages.reduce((s, v) => s + v.latitude, 0) / villages.length,
    villages.reduce((s, v) => s + v.longitude, 0) / villages.length,
  ]

  return (
    <div>
      <div className="aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] sm:aspect-[21/9]">
        <MapContainer
          center={centre}
          zoom={9}
          scrollWheelZoom={false}
          zoomControl={false}
          attributionControl={false}
          className="h-full w-full"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ZoomControl position="bottomright" />
          {villages.map((v) => (
            <Marker icon={REPERE} key={v.id} position={[v.latitude, v.longitude]}>
              <Popup>
                <a href={`/culture-mabi/villages/${v.id}`} className="font-medium text-primaire-fonce hover:underline">
                  {v.nom}
                </a>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <p className="mt-2 text-sm text-encre/70">
        {'© '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="hover:underline">
          OpenStreetMap
        </a>
      </p>
    </div>
  )
}
