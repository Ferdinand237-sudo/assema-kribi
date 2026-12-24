import { createClient } from '@/lib/supabase/server'
import { Page, Vide, Vignette } from '@/components/page'
import { Banniere } from '@/components/banniere'
import Reveal from '@/components/reveal'

export const dynamic = 'force-dynamic'

export default async function PageGalerie() {
  const supabase = await createClient()

  const { data: albums } = await supabase
    .from('galerie_albums')
    .select('id, nom, description, galerie_medias(id, url, type)')
    .order('created_at', { ascending: false })

  return (
    <Page banniere={<Banniere photo="lobe-cascade" titre="Galerie" intro="Les souvenirs en images de la communauté ASSEMA." />}>
      {albums && albums.length > 0 ? (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((album: any, i: number) => {
            const couverture = (album.galerie_medias ?? []).find((m: any) => m.type !== 'video')?.url
            const nbMedias = album.galerie_medias?.length ?? 0
            return (
              <Reveal key={album.id} delayMs={(i % 3) * 80}>
                <a href={`/galerie/${album.id}`} className="carte-interactive">
                  <Vignette src={couverture} icone="photo" className="aspect-[4/3]" />
                  <h2 className="titre-carte mt-4">{album.nom}</h2>
                  {album.description && <p className="mt-1 line-clamp-2 text-encre/75">{album.description}</p>}
                  <p className="mt-1 text-encre/75">{nbMedias > 0 ? `${nbMedias} média${nbMedias > 1 ? 's' : ''}` : 'Aucun média'}</p>
                </a>
              </Reveal>
            )
          })}
        </div>
      ) : (
        <Vide icone="photo">Aucun album pour le moment.</Vide>
      )}
    </Page>
  )
}
