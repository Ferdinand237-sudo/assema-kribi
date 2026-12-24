import { requireModuleManager } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { modifierProjet } from '../actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageModifierProjet({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase } = await requireModuleManager('projets')

  const { data: projet } = await supabase
    .from('projets')
    .select('id, titre, description, resultats')
    .eq('id', id)
    .single()

  if (!projet) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/gestion/projets">Gestion des projets réalisés</Retour>
      <h1 className="titre-section mb-8">Modifier le projet</h1>

      <form action={modifierProjet} className="cadre space-y-4">
        <input type="hidden" name="id" value={projet.id} />
        <label className="block">
          <span className="etiquette">Titre du projet</span>
          <input name="titre" defaultValue={projet.titre} required className="champ" />
        </label>
        <EditeurFormatte name="description" defaultValue={projet.description ?? ''} etiquette="Description" rows={3} />
        <EditeurFormatte name="resultats" defaultValue={projet.resultats ?? ''} etiquette="Résultats et impacts" rows={3} />
        <div>
          <label htmlFor="medias" className="etiquette">Ajouter des photos / vidéos</label>
          <input id="medias" type="file" name="medias" accept="image/*,video/*" multiple className="champ-fichier" />
          <p className="mt-1 text-sm text-encre/75">Les médias existants restent inchangés ; gère-les depuis la liste après l'enregistrement.</p>
        </div>
        <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer les modifications</BoutonEnvoi>
      </form>
    </div>
  )
}
