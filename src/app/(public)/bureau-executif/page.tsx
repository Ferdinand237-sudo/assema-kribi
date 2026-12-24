import { createClient } from '@/lib/supabase/server'
import { EnTete, Page, Portrait, Vide } from '@/components/page'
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
    <Page>
      <EnTete titre="Bureau exécutif" />
      {membres && membres.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {membres.map((m: any, i: number) => (
            <Reveal key={m.id} delayMs={(i % 4) * 80}>
              <a href={`/membres/${m.id}`} className="carte-interactive text-center">
                <Portrait
                  src={m.profile_privacy?.show_photo ? m.avatar_url : null}
                  nom={m.first_name}
                  className="mx-auto h-32 w-32 text-5xl sm:h-44 sm:w-44"
                />
                <h2 className="titre-carte mt-4">{m.first_name} {m.last_name}</h2>
                <p className="font-medium text-primaire-fonce">{m.poste_bureau}</p>
                {m.bio && <p className="mt-2 line-clamp-3 text-encre/75">{m.bio}</p>}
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
