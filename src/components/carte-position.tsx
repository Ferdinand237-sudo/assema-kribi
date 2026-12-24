'use client'

import dynamic from 'next/dynamic'

const CartePositionLeaflet = dynamic(() => import('./carte-position-leaflet'), {
  ssr: false,
  loading: () => <div className="aspect-[4/3] w-full rounded-[1.75rem] bg-fond-clair sm:aspect-[16/9]" />,
})

export default function CartePosition(props: {
  latitude?: number | null
  longitude?: number | null
  modifiable?: boolean
}) {
  return <CartePositionLeaflet {...props} />
}
