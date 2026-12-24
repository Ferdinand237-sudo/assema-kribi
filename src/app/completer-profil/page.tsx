import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { completerProfil } from './actions'
import ZoomableImage from '@/components/zoomable-image'
import EspaceConnexion from '@/components/espace-connexion'
import { Alerte } from '@/components/page'

export default async function PageCompleterProfil({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>
}) {
  const { erreur } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/connexion')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('first_name, last_name, filiere, avatar_url')
    .eq('id', user.id)
    .single()

  return (
    <EspaceConnexion
      titre="Encore une étape"
      intro="On a récupéré tes infos depuis Google. Complète juste ta filière pour finaliser ton profil ASSEMA."
    >
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      {profile?.avatar_url && (
        <ZoomableImage src={profile.avatar_url} alt="Photo de profil" className="mb-6 h-20 w-20 rounded-full object-cover" />
      )}
      <form action={completerProfil} className="space-y-4">
        <div className="grid gap-4 min-[380px]:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="etiquette">Prénom</label>
            <input id="firstName" name="firstName" defaultValue={profile?.first_name ?? ''} required className="champ" />
          </div>
          <div>
            <label htmlFor="lastName" className="etiquette">Nom</label>
            <input id="lastName" name="lastName" defaultValue={profile?.last_name ?? ''} required className="champ" />
          </div>
        </div>
        <div>
            <label htmlFor="filiere" className="etiquette">Ta filière</label>
            <input id="filiere" name="filiere" defaultValue={profile?.filiere ?? ''} placeholder="ex : Génie Numérique" required className="champ" />
          </div>
        <button type="submit" className="bouton bouton-primaire w-full">Continuer</button>
      </form>
    </EspaceConnexion>
  )
}
