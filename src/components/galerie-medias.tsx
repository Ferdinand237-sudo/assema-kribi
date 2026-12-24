import ZoomableImage from '@/components/zoomable-image'

type Media = { id: string; url: string; type?: string; legende?: string | null }

/** Mosaïque de photos et vidéos : la première est mise en avant, chaque photo s'agrandit. */
export default function GalerieMedias({ medias, alt }: { medias: Media[]; alt: string }) {
  const enAvant = medias.length === 1 || medias.length > 3

  return (
    <div className="mb-12 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {medias.map((m, i) => {
        const grande = i === 0 && enAvant
        return (
          <figure key={m.id} className={grande ? 'col-span-2 row-span-2' : ''}>
            <div className={`vignette ${medias.length === 1 ? 'aspect-[4/3]' : 'aspect-square'}`}>
              {m.type === 'video' ? (
                <video src={m.url} controls className="h-full w-full object-cover" />
              ) : (
                <ZoomableImage src={m.url} alt={m.legende || alt} className="h-full w-full object-cover" />
              )}
            </div>
            {m.legende && <figcaption className="mt-2 text-encre/75">{m.legende}</figcaption>}
          </figure>
        )
      })}
    </div>
  )
}
