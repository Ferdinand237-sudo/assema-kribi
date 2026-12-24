'use client'

import dynamic from 'next/dynamic'

const CarteVillagesLeaflet = dynamic(() => import('./carte-villages-leaflet'), {
  ssr: false,
  loading: () => <div className="aspect-[4/3] w-full rounded-[1.75rem] bg-fond-clair sm:aspect-[21/9]" />,
})

type Village = { id: string; nom: string; latitude: number; longitude: number }

export default function CarteVillages({ villages }: { villages: Village[] }) {
  return <CarteVillagesLeaflet villages={villages} />
}
