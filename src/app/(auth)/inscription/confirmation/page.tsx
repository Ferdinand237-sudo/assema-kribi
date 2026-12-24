import EspaceConnexion from '@/components/espace-connexion'
import Icone from '@/components/icone'

export default function PageConfirmation() {
  return (
    <EspaceConnexion titre="Vérifie ta boîte mail" intro="Un email de confirmation t'a été envoyé. Clique sur le lien pour activer ton compte.">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-soleil">
        <Icone nom="courrier" className="h-9 w-9" />
      </span>
    </EspaceConnexion>
  )
}
