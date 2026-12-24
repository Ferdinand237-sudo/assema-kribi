import { createClient } from '@/lib/supabase/server'
import { Page, Vide } from '@/components/page'
import { Banniere } from '@/components/banniere'
import Reveal from '@/components/reveal'

export const dynamic = 'force-dynamic'

export default async function PageBureauExecutif() {
  const supabase = await createClient()

  const { data: membres } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, poste_bureau, avatar_url, bio, profile_privacy(show_photo)')
    .not('poste_bureau', 'is', null)
    .order('poste_bureau')

  return (
    <Page banniere={<Banniere photo="lobe-aerienne" titre="Bureau exécutif" intro="Les étudiants qui portent l'association au quotidien." />}>
      {membres && membres.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {membres.map((m: any, i: number) => (
            <Reveal key={m.id} delayMs={(i % 4) * 80}>
              <a href={`/membres/${m.id}`} className="carte-interactive">
                <div className={`talent ${i % 2 ? 'bg-encre' : 'bg-primaire-fonce'}`}>
                  {m.profile_privacy?.show_photo && m.avatar_url ? (
                    <img src={m.avatar_url} alt="" loading="lazy" />
                  ) : (
                    <span aria-hidden="true" className="talent-initiale">{m.first_name?.trim()?.[0]?.toUpperCase() ?? '?'}</span>
                  )}
                  <div className="relative">
                    <h2 className="titre-carte !text-white">{m.first_name} {m.last_name}</h2>
                    <p>{m.poste_bureau}</p>
                  </div>
                </div>
                {m.bio && <p className="mt-4 line-clamp-3 text-encre/75">{m.bio}</p>}
              </a>
            </Reveal>
          ))}
        </div>
      ) : (
        <Vide icone="personne">Le bureau exécutif n'a pas encore été renseigné.</Vide>
      )}
    </Page>
  )
}
