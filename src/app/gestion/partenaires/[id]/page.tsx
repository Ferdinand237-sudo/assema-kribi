import { requireModuleManager } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { modifierPartenaire } from '../actions'
import BoutonEnvoi from '@/components/bouton-envoi'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageModifierPartenaire({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase } = await requireModuleManager('partenaires')

  const { data: partenaire } = await supabase
    .from('partenaires')
    .select('id, nom, description, lien, logo_url')
    .eq('id', id)
    .single()

  if (!partenaire) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/gestion/partenaires">Gestion des partenaires</Retour>
      <h1 className="titre-section mb-8">Modifier le partenaire</h1>

      <form action={modifierPartenaire} className="cadre space-y-4">
        <input type="hidden" name="id" value={partenaire.id} />
        <div>
          <label htmlFor="nom" className="etiquette">Nom</label>
          <input id="nom" name="nom" defaultValue={partenaire.nom} placeholder="Nom du partenaire" required className="champ" />
        </div>
        <div>
          <label htmlFor="description" className="etiquette">Description</label>
          <textarea id="description" name="description" defaultValue={partenaire.description ?? ''} placeholder="Description" rows={2} className="champ" />
        </div>
        <div>
          <label htmlFor="lien" className="etiquette">Site web</label>
          <input id="lien" name="lien" type="url" defaultValue={partenaire.lien ?? ''} placeholder="https://..." className="champ" />
        </div>
        <div>
          <label htmlFor="logo" className="etiquette">Logo</label>
          {partenaire.logo_url && <img src={partenaire.logo_url} alt="" className="mb-2 h-10 w-10 object-contain" />}
          <input id="logo" type="file" name="logo" accept="image/*" className="champ-fichier" />
          <p className="mt-1 text-sm text-encre/75">Laisser vide pour conserver le logo actuel.</p>
        </div>
        <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer les modifications</BoutonEnvoi>
      </form>
    </div>
  )
}
