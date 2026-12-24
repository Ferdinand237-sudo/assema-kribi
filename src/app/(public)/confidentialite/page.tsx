import { createClient } from '@/lib/supabase/server'
import { EnTete, Page, Vide } from '@/components/page'
import { CREDITS_PHOTO } from '@/lib/photos'
import ContenuFormatte from '@/components/contenu-formatte'

export const dynamic = 'force-dynamic'

export default async function PageConfidentialite() {
  const supabase = await createClient()
  const { data } = await supabase.from('pages_contenu').select('contenu').eq('slug', 'confidentialite').single()
  const c = (data?.contenu ?? {}) as Record<string, string>

  return (
    <Page largeur="texte">
      <EnTete titre="Confidentialité et propriétés" />
      {c.contenu ? <ContenuFormatte texte={c.contenu} /> : <Vide icone="fichier">Cette page est en cours de rédaction.</Vide>}

      <section id="credits-photo" className="mt-14 border-t border-trait pt-8">
        <h2 className="titre-section">Crédits photo</h2>
        <p className="mt-4">
          Les grandes photos du site montrent les chutes de la Lobé, près de Kribi. Elles viennent de Wikimedia Commons,
          sous licence{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" className="text-primaire-fonce underline">CC BY-SA 4.0</a>,
          et ont été recadrées et redimensionnées.
        </p>
        <ul className="mt-4 space-y-2">
          {CREDITS_PHOTO.map((c) => (
            <li key={c.page}>
              <a href={c.page} className="text-primaire-fonce underline">{c.titre}</a>, par {c.auteur}
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
