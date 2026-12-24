import { connecter, connecterAvecGoogle } from '../actions'
import EspaceConnexion, { ContinuerAvecGoogle } from '@/components/espace-connexion'
import { Alerte } from '@/components/page'

export default async function PageConnexion({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>
}) {
  const { erreur } = await searchParams

  return (
    <EspaceConnexion titre="Content de te revoir" intro="Connecte-toi pour retrouver l'espace ASSEMA Kribi.">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      <ContinuerAvecGoogle action={connecterAvecGoogle} />
      <form action={connecter} className="space-y-4">
        <div>
            <label htmlFor="email" className="etiquette">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="champ" />
          </div>
        <div>
            <label htmlFor="password" className="etiquette">Mot de passe</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="champ" />
          </div>
        <button type="submit" className="bouton bouton-primaire w-full">Se connecter</button>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-x-6">
        <a href="/mot-de-passe-oublie" className="inline-flex min-h-11 items-center font-medium text-primaire-fonce hover:underline">Mot de passe oublié ?</a>
        <a href="/inscription" className="inline-flex min-h-11 items-center font-medium text-primaire-fonce hover:underline">Créer un compte</a>
      </div>
    </EspaceConnexion>
  )
}
