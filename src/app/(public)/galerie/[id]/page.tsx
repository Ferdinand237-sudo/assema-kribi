import { createClient } from '@/lib/supabase/server'
import { EnTete, Page, Vide } from '@/components/page'
import GalerieMedias from '@/components/galerie-medias'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function PageAlbum({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: album } = await supabase
    .from('galerie_albums')
    .select('id, nom, description, galerie_medias(id, url, type)')
    .eq('id', id)
    .single()

  if (!album) notFound()

  return (
    <Page>
      <EnTete titre={album.nom} intro={album.description} retour={{ href: '/galerie', label: 'Galerie' }} />
      {album.galerie_medias?.length > 0 ? (
        <GalerieMedias medias={album.galerie_medias as any[]} alt={album.nom} />
      ) : (
        <Vide icone="photo">Aucun média dans cet album pour le moment.</Vide>
      )}
    </Page>
  )
}
