import { createClient } from '@/lib/supabase/server'
import { Page, Portrait, Vide } from '@/components/page'
import { Banniere } from '@/components/banniere'
import Reveal from '@/components/reveal'
import { extraireTexte } from '@/lib/texte'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Grandes figures Mabi',
  description: "Biographies des grandes figures, élites et sages du peuple Mabi de Kribi, Sud Cameroun.",
  alternates: { canonical: '/culture-mabi/figures' },
}

function formaterDate(date: string | null) {
  if (!date) return null
  return new Date(date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default async function PageFiguresMabi() {
  const supabase = await createClient()

  const { data: figures } = await supabase
    .from('figures_mabi')
    .select('id, nom, photo_url, biographie, date_naissance, date_deces, vivant, village')
    .order('nom')

  return (
    <Page banniere={<Banniere photo="lobe-cascade" titre="Grandes figures Mabi" intro="Les élites, sages et héros qui ont marqué l'histoire de notre peuple." retour={{ href: '/culture-mabi', label: 'Culture Mabi' }} />}>
      {figures && figures.length > 0 ? (
        <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
          {figures.map((f, i) => (
            <Reveal key={f.id} delayMs={(i % 2) * 80}>
              <a href={`/culture-mabi/figures/${f.id}`} className="carte-interactive !flex gap-5 sm:gap-7">
                <Portrait src={f.photo_url} nom={f.nom} className="h-24 w-24 text-4xl sm:h-36 sm:w-36" />
                <div className="min-w-0 self-center">
                  <h2 className="titre-carte">{f.nom}</h2>
                  <p className="text-encre/75">
                    {[f.village, f.vivant ? 'en vie' : 'décédé(e)'].filter(Boolean).join(', ')}
                  </p>
                  {(f.date_naissance || f.date_deces) && (
                    <p className="text-encre/75">
                      {formaterDate(f.date_naissance)}
                      {!f.vivant && f.date_deces && ` – ${formaterDate(f.date_deces)}`}
                    </p>
                  )}
                  {f.biographie && <p className="mt-2 line-clamp-3">{extraireTexte(f.biographie, 160)}</p>}
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      ) : (
        <Vide icone="personne">Aucune figure enregistrée pour le moment.</Vide>
      )}
    </Page>
  )
}
