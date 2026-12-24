import { createClient } from '@/lib/supabase/server'
import { Page, Vide } from '@/components/page'
import { Banniere } from '@/components/banniere'
import ContenuFormatte from '@/components/contenu-formatte'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'À propos',
  description: "Histoire, vision, missions et valeurs de l'ASSEMA, l'association des étudiants Mabi de Kribi, Sud Cameroun.",
  alternates: { canonical: '/a-propos' },
}

export default async function PageAPropos() {
  const supabase = await createClient()
  const { data } = await supabase.from('pages_contenu').select('contenu').eq('slug', 'a-propos').single()
  const c = (data?.contenu ?? {}) as Record<string, string>

  const missions = (c.missions ?? '').split('\n').filter(Boolean)
  const objectifs = (c.objectifs ?? '').split('\n').filter(Boolean)

  const rienRenseigne = !c.histoire && !c.vision && !c.valeurs && missions.length === 0 && objectifs.length === 0

  const partie = (titre: string, contenu: React.ReactNode) => (
    <section className="grid gap-3 border-t border-trait py-10 first:border-t-0 first:pt-0 lg:grid-cols-[1fr_2fr] lg:gap-12 lg:py-14">
      <h2 className="titre-section">{titre}</h2>
      <div className="max-w-2xl text-lg">{contenu}</div>
    </section>
  )

  const liste = (lignes: string[]) => (
    <ul className="space-y-4">
      {lignes.map((l, i) => (
        <li key={i} className="flex gap-4">
          <span aria-hidden="true" className="mt-[0.45em] h-3.5 w-3.5 flex-shrink-0 rounded-full bg-soleil" />
          <span className="min-w-0">{l}</span>
        </li>
      ))}
    </ul>
  )

  return (
    <Page banniere={<Banniere photo="lobe-aerienne" titre="À propos de l'ASSEMA" intro="Qui nous sommes, ce qui nous rassemble et ce que nous voulons construire." />}>
      {c.histoire && partie('Présentation générale', <ContenuFormatte texte={c.histoire} />)}
      {c.vision && partie('Vision', <ContenuFormatte texte={c.vision} />)}
      {missions.length > 0 && partie('Missions', liste(missions))}
      {objectifs.length > 0 && partie('Objectifs', liste(objectifs))}
      {c.valeurs && partie('Valeurs', <ContenuFormatte texte={c.valeurs} />)}
      {rienRenseigne && <Vide icone="conte">Cette page est en cours de rédaction.</Vide>}
    </Page>
  )
}
