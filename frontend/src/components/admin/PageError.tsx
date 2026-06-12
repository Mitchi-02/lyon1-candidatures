import { AlertBox } from "@/components/ui/alert-box"

interface PageErrorProps {
  title: string
  description: string
}

export function PageError({ title, description }: PageErrorProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">{title}</h2>
        <p className="text-text-sub dark:text-text-sub-dark">{description}</p>
      </div>
      <AlertBox variant="error" title="Erreur de chargement">
        Une erreur s'est produite lors du chargement des données. Veuillez réessayer plus tard.
      </AlertBox>
    </div>
  )
}
