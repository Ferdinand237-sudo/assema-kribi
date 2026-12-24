import { requireModuleManager } from '@/lib/auth/guards'
import { creerAlbum, modifierAlbum, supprimerAlbum, ajouterMedias, supprimerMedia } from './actions'
import BoutonConfirmation from '@/components/bouton-confirmation'
import BoutonEnvoi from '@/components/bouton-envoi'
import Icone from '@/components/icone'

export const dynamic = 'force-dynamic'

export default async function PageGestionGalerie() {
  const { supabase } = await requireModuleManager('galerie')

  const { data: albums } = await supabase
    .from('galerie_albums')
    .select('id, nom, description, galerie_medias(id, url, type)')
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="titre-section mb-8">Gestion de la galerie</h1>

      <form action={creerAlbum} className="cadre mb-12 space-y-4">
        <h2 className="titre-carte">Nouvel album</h2>
        <label className="block">
          <span className="etiquette">Nom de l'album</span>
          <input name="nom" placeholder="ex : Journée culturelle 2025" required className="champ" />
        </label>
        <label className="block">
          <span className="etiquette">Description</span>
          <textarea name="description" rows={2} className="champ" />
        </label>
        <button type="submit" className="bouton bouton-primaire">
          Créer
        </button>
      </form>

      <div className="space-y-8">
        {albums?.map((album: any) => (
          <div key={album.id} className="cadre">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
              <div>
                <h3 className="titre-carte">{album.nom}</h3>
                {album.description && <p className="text-sm text-encre/75">{album.description}</p>}
              </div>
              <form action={supprimerAlbum}>
                <input type="hidden" name="id" value={album.id} />
                <BoutonConfirmation message={`Supprimer définitivement l'album "${album.nom}" et tous ses médias ?`} className="action action-danger">
                  Supprimer l'album
                </BoutonConfirmation>
              </form>
            </div>

            <details className="mb-3">
              <summary className="action">Modifier le nom / la description</summary>
              <form action={modifierAlbum} className="mt-2 space-y-2">
                <input type="hidden" name="id" value={album.id} />
                <input aria-label="Nom" name="nom" defaultValue={album.nom} required className="champ" />
                <textarea aria-label="Description" name="description" defaultValue={album.description ?? ''} rows={2} className="champ" />
                <BoutonEnvoi className="bouton bouton-secondaire bouton-petit" texteEnvoi="Enregistrement...">Enregistrer</BoutonEnvoi>
              </form>
            </details>

            {(album.galerie_medias ?? []).length > 0 && (
              <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {album.galerie_medias.map((m: any) => (
                  <div key={m.id} className="relative overflow-hidden rounded-2xl">
                    {m.type === 'video' ? (
                      <video src={m.url} className="h-28 w-full object-cover" />
                    ) : (
                      <img src={m.url} alt="" className="h-28 w-full object-cover" />
                    )}
                    <form action={supprimerMedia} className="absolute right-1 top-1">
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" aria-label="Supprimer cette image" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-erreur">
                        <Icone nom="fermer" />
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}

            <form action={ajouterMedias} className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input type="hidden" name="albumId" value={album.id} />
              <input aria-label="Photos ou vidéos à ajouter" type="file" name="medias" accept="image/*,video/*" multiple className="champ-fichier flex-1" />
              <button type="submit" className="bouton bouton-secondaire bouton-petit">
                Ajouter
              </button>
            </form>
          </div>
        ))}
        {(!albums || albums.length === 0) && (
          <p className="text-encre/75">Aucun album pour le moment, crée le premier ci-dessus.</p>
        )}
      </div>
    </div>
  )
}