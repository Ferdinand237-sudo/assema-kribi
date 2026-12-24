import { createClient } from '@/lib/supabase/server'
import { EnTete, Page, Vide } from '@/components/page'
import ContenuFormatte from '@/components/contenu-formatte'

export const dynamic = 'force-dynamic'

export default async function PageConditionsUtilisation() {
  const supabase = await createClient()
  const { data } = await supabase.from('pages_contenu').select('contenu').eq('slug', 'conditions-utilisation').single()
  const c = (data?.contenu ?? {}) as Record<string, string>

  return (
    <Page largeur="texte">
      <EnTete titre="Conditions d'utilisation" />
      {c.contenu ? <ContenuFormatte texte={c.contenu} /> : <Vide icone="fichier">Cette page est en cours de rédaction.</Vide>}
    </Page>
  )
}
