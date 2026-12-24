import { createClient } from '@/lib/supabase/server'
import { Alerte, Page } from '@/components/page'
import { Banniere } from '@/components/banniere'
import Icone from '@/components/icone'
import BoutonEnvoi from '@/components/bouton-envoi'
import { envoyerMessageContact } from './actions'
import ContenuFormatte from '@/components/contenu-formatte'

export const dynamic = 'force-dynamic'

export default async function PageContact({
  searchParams,
}: {
  searchParams: Promise<{ succes?: string; erreur?: string }>
}) {
  const { succes, erreur } = await searchParams
  const supabase = await createClient()
  const { data } = await supabase.from('pages_contenu').select('contenu').eq('slug', 'contact').single()
  const c = (data?.contenu ?? {}) as Record<string, string>

  return (
    <Page banniere={<Banniere photo="lobe-pirogue" titre="Contact" intro="Une question, une idée, une envie de participer ? Écris-nous." />}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div className="text-lg">
          {c.intro && <ContenuFormatte texte={c.intro} />}
          <dl className="mt-6 space-y-5">
            {c.adresse && (
              <div className="flex gap-4">
                <Icone nom="lieu" className="mt-1 h-6 w-6 text-primaire-fonce" />
                <div className="min-w-0"><dt className="font-medium">Adresse</dt><dd className="text-encre/80">{c.adresse}</dd></div>
              </div>
            )}
            {c.reseaux_sociaux && (
              <div className="flex gap-4">
                <Icone nom="bulle" className="mt-1 h-6 w-6 text-primaire-fonce" />
                <div className="min-w-0"><dt className="font-medium">Réseaux sociaux</dt><dd className="text-encre/80">{c.reseaux_sociaux}</dd></div>
              </div>
            )}
          </dl>
        </div>

        <div>
          {succes && <Alerte type="succes">Ton message a bien été envoyé, merci !</Alerte>}
          {erreur && <Alerte type="erreur">Ton message n'est pas parti. Vérifie les champs et réessaie.</Alerte>}

          <form action={envoyerMessageContact} className="cadre space-y-4">
            <div>
              <label htmlFor="nom" className="etiquette">Ton nom</label>
              <input id="nom" name="nom" autoComplete="name" required className="champ" />
            </div>
            <div>
              <label htmlFor="email" className="etiquette">Ton email</label>
              <input id="email" name="email" type="email" autoComplete="email" required className="champ" />
            </div>
            <div>
              <label htmlFor="sujet" className="etiquette">Sujet (facultatif)</label>
              <input id="sujet" name="sujet" className="champ" />
            </div>
            <div>
              <label htmlFor="message" className="etiquette">Ton message</label>
              <textarea id="message" name="message" rows={5} required className="champ" />
            </div>
            <BoutonEnvoi className="bouton bouton-primaire w-full sm:w-auto">Envoyer</BoutonEnvoi>
          </form>
        </div>
      </div>
    </Page>
  )
}
