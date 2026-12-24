import { inscrire, connecterAvecGoogle } from '../actions'
import EspaceConnexion, { ContinuerAvecGoogle } from '@/components/espace-connexion'
import { Alerte } from '@/components/page'

export default async function PageInscription({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>
}) {
  const { erreur } = await searchParams

  return (
    <EspaceConnexion titre="Rejoindre l'ASSEMA" intro="Crée ton compte pour accéder à l'espace communautaire.">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      <ContinuerAvecGoogle action={connecterAvecGoogle} />
      <form action={inscrire} className="space-y-4">
        <div className="grid gap-4 min-[380px]:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="etiquette">Prénom</label>
            <input id="firstName" name="firstName" autoComplete="given-name" required className="champ" />
          </div>
          <div>
            <label htmlFor="lastName" className="etiquette">Nom</label>
            <input id="lastName" name="lastName" autoComplete="family-name" required className="champ" />
          </div>
        </div>
        <div>
            <label htmlFor="filiere" className="etiquette">Filière</label>
            <input id="filiere" name="filiere" placeholder="ex : Génie Numérique" required className="champ" />
          </div>
        <div>
            <label htmlFor="email" className="etiquette">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="champ" />
          </div>
        <div>
            <label htmlFor="password" className="etiquette">Mot de passe</label>
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={6} aria-describedby="aide-mdp" required className="champ" /><p id="aide-mdp" className="mt-1.5 text-sm text-encre/75">6 caractères au minimum.</p>
          </div>
        <button type="submit" className="bouton bouton-primaire w-full">S'inscrire</button>
      </form>
      <p className="mt-5">
        Déjà membre ? <a href="/connexion" className="inline-flex min-h-11 items-center font-medium text-primaire-fonce hover:underline">Se connecter</a>
      </p>
    </EspaceConnexion>
  )
}
