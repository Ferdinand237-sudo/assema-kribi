import { createClient } from '@/lib/supabase/server'
import { Page, Vide, Vignette } from '@/components/page'
import { Banniere } from '@/components/banniere'
import Reveal from '@/components/reveal'
import CarteVillages from '@/components/carte-villages'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Villages Mabi',
  description: "Recensement des villages du peuple Mabi à Kribi, Sud Cameroun : population, chefferie traditionnelle, histoire et patrimoine.",
  alternates: { canonical: '/culture-mabi/villages' },
}

export default async function PageVillagesMabi() {
  const supabase = await createClient()

  const { data: villages } = await supabase
    .from('villages_mabi')
    .select('id, nom, description, population_estimee, chef_nom, chef_photo_url, latitude, longitude, village_medias(url)')
    .order('nom')

  const villagesLocalises = (villages ?? []).filter(
    (v): v is typeof v & { latitude: number; longitude: number } => v.latitude != null && v.longitude != null
  )

  return (
    <Page banniere={<Banniere photo="lobe-riviere" titre="Villages Mabi" intro="Le recensement et la mémoire des villages de notre communauté." retour={{ href: '/culture-mabi', label: 'Culture Mabi' }} />}>
      {villagesLocalises.length > 0 && (
        <div className="mb-14">
          <CarteVillages villages={villagesLocalises} />
        </div>
      )}
      {villages && villages.length > 0 ? (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {villages.map((v: any, i: number) => (
            <Reveal key={v.id} delayMs={(i % 3) * 80}>
              <a href={`/culture-mabi/villages/${v.id}`} className="carte-interactive">
                <Vignette src={v.village_medias?.[0]?.url} icone="village" className="aspect-[4/3]" />
                <h2 className="titre-carte mt-4">{v.nom}</h2>
                {v.population_estimee && <p className="text-encre/75">Environ {v.population_estimee} habitants</p>}
                {v.chef_nom && <p className="text-encre/75">Chef : {v.chef_nom}</p>}
              </a>
            </Reveal>
          ))}
        </div>
      ) : (
        <Vide icone="village">Le recensement des villages n'a pas encore commencé.</Vide>
      )}
    </Page>
  )
}
