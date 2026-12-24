import { demanderReinitialisation } from '../actions'
import EspaceConnexion from '@/components/espace-connexion'
import { Alerte } from '@/components/page'
import Icone from '@/components/icone'

export default async function PageMotDePasseOublie({
  searchParams,
}: {
  searchParams: Promise<{ envoye?: string }>
}) {
  const { envoye } = await searchParams

  return (
    <EspaceConnexion
      titre="Mot de passe oublié"
      intro="Entre ton email et on t'envoie un lien pour définir un nouveau mot de passe. C'est pratique aussi si tu t'es inscrit avec Google et que tu veux désormais te connecter avec un mot de passe."
    >
      {envoye ? (
        <Alerte type="succes">Si un compte existe avec cet email, un lien de réinitialisation vient d'être envoyé.</Alerte>
      ) : (
        <form action={demanderReinitialisation} className="space-y-4">
          <div>
            <label htmlFor="email" className="etiquette">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="champ" />
          </div>
          <button type="submit" className="bouton bouton-primaire w-full">Envoyer le lien</button>
        </form>
      )}
      <a href="/connexion" className="mt-5 inline-flex min-h-11 items-center gap-1 font-medium text-primaire-fonce hover:underline">
        <Icone nom="retour" />
        Retour à la connexion
      </a>
    </EspaceConnexion>
  )
}
