import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { definirNouveauMotDePasse } from '../actions'
import EspaceConnexion from '@/components/espace-connexion'
import { Alerte } from '@/components/page'

export default async function PageReinitialiserMotDePasse({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>
}) {
  const { erreur } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/mot-de-passe-oublie')

  return (
    <EspaceConnexion titre="Nouveau mot de passe" intro="Choisis le mot de passe que tu veux utiliser pour te connecter avec ton email.">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      <form action={definirNouveauMotDePasse} className="space-y-4">
        <div>
            <label htmlFor="password" className="etiquette">Nouveau mot de passe</label>
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={6} required className="champ" />
          </div>
        <button type="submit" className="bouton bouton-primaire w-full">Enregistrer</button>
      </form>
    </EspaceConnexion>
  )
}
