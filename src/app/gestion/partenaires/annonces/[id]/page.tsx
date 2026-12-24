import { requireModuleManager } from '@/lib/auth/guards'
import { notFound } from 'next/navigation'
import { modifierAnnonce } from '../../actions'
import EditeurFormatte from '@/components/editeur-formatte'
import BoutonEnvoi from '@/components/bouton-envoi'
import { Retour } from '@/components/page'

export const dynamic = 'force-dynamic'

export default async function PageModifierAnnonce({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase } = await requireModuleManager('partenaires')

  const { data: annonce } = await supabase
    .from('annonces_partenaires')
    .select('id, title, content, image_url, partenaires(nom)')
    .eq('id', id)
    .single()

  if (!annonce) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Retour href="/gestion/partenaires">Gestion des partenaires</Retour>
      <h1 className="titre-section mb-2">Modifier l'annonce</h1>
      <p className="mb-6 text-encre/75">{(annonce.partenaires as any)?.nom}</p>

      <form action={modifierAnnonce} className="cadre space-y-4">
        <input type="hidden" name="id" value={annonce.id} />
        <label className="block">
          <span className="etiquette">Titre de l'annonce</span>
          <input name="title" defaultValue={annonce.title} required className="champ" />
        </label>
        <EditeurFormatte name="content" defaultValue={annonce.content} etiquette="Contenu de l'annonce" required />
        <div>
          <label htmlFor="image" className="etiquette">Image</label>
          {annonce.image_url && <img src={annonce.image_url} alt="" className="mb-2 h-40 w-full rounded-3xl object-cover" />}
          <input id="image" type="file" name="image" accept="image/*" className="champ-fichier" />
          <p className="mt-1 text-sm text-encre/75">Laisser vide pour conserver l'image actuelle.</p>
        </div>
        <BoutonEnvoi texteEnvoi="Enregistrement...">Enregistrer les modifications</BoutonEnvoi>
      </form>
    </div>
  )
}
