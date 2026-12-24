import { createClient } from '@/lib/supabase/server'
import { EnTete, Page, Portrait } from '@/components/page'
import Galerie from '@/components/galerie-medias'
import { notFound } from 'next/navigation'
import ContenuFormatte from '@/components/contenu-formatte'
import ZoomableImage from '@/components/zoomable-image'
import CartePosition from '@/components/carte-position'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()

  const { data: village } = await supabase
    .from('villages_mabi')
    .select('nom, description, population_estimee')
    .eq('id', id)
    .single()

  if (!village) return {}

  const description = village.description
    || `Le village Mabi de ${village.nom}, Kribi, Sud Cameroun${village.population_estimee ? ` (~${village.population_estimee} habitants)` : ''}. Histoire, chefferie et patrimoine.`
  const url = `/culture-mabi/villages/${id}`

  return {
    title: `${village.nom} — Village Mabi`,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${village.nom} — Village Mabi`, description, url, type: 'article' },
  }
}

export default async function PageVillage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: village } = await supabase
    .from('villages_mabi')
    .select('*, village_medias(id, url, legende), village_chefferie_membres(id, nom, fonction, photo_url, bio)')
    .eq('id', id)
    .single()

  if (!village) notFound()

  return (
    <Page>
      <EnTete
        titre={village.nom}
        intro={village.population_estimee ? `Population estimée : environ ${village.population_estimee} habitants` : undefined}
        retour={{ href: '/culture-mabi/villages', label: 'Tous les villages' }}
      />

      {village.village_medias?.length > 0 && <Galerie medias={village.village_medias} alt={village.nom} />}

      <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <div className="min-w-0 space-y-10 text-lg">
          {village.description && <p>{village.description}</p>}
          {village.histoire && (
            <section>
              <h2 className="titre-section mb-3">Histoire</h2>
              <ContenuFormatte texte={village.histoire} />
            </section>
          )}
        </div>

        <div className="min-w-0 space-y-8">
          {village.chef_nom && (
            <section className="cadre">
              <div className="flex items-center gap-4">
                {village.chef_photo_url ? (
                  <ZoomableImage src={village.chef_photo_url} alt={village.chef_nom} className="h-20 w-20 flex-shrink-0 rounded-full object-cover" />
                ) : (
                  <Portrait nom={village.chef_nom} className="h-20 w-20 !bg-white text-3xl" />
                )}
                <div className="min-w-0">
                  <h2 className="titre-carte">{village.chef_nom}</h2>
                  <p className="text-encre/75">Chef du village</p>
                </div>
              </div>
              {village.chef_bio && <div className="mt-3"><ContenuFormatte texte={village.chef_bio} /></div>}
            </section>
          )}
          {village.latitude != null && village.longitude != null && (
            <CartePosition latitude={village.latitude} longitude={village.longitude} />
          )}
        </div>
      </div>

      {village.village_chefferie_membres?.length > 0 && (
        <section className="mt-16">
          <h2 className="titre-section mb-8">Membres de la chefferie</h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {village.village_chefferie_membres.map((m: any) => (
              <div key={m.id} className="text-center">
                {m.photo_url ? (
                  <ZoomableImage src={m.photo_url} alt="" className="mx-auto h-28 w-28 rounded-full object-cover" />
                ) : (
                  <Portrait nom={m.nom} className="mx-auto h-28 w-28 text-4xl" />
                )}
                <p className="mt-3 text-lg font-semibold leading-snug">{m.nom}</p>
                {m.fonction && <p className="font-medium text-primaire-fonce">{m.fonction}</p>}
                {m.bio && <p className="mt-1 text-encre/75">{m.bio}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </Page>
  )
}
