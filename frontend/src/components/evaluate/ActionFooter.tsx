"use client"

import { useState } from "react"
import { Forward, Save, UserX } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import { categorieOptions, categorieLabels, categorieDescriptions, type Categorie } from "./types"

// Types pour les évaluateurs
export interface Evaluateur {
  id: string
  nom: string
  prenom: string
  role?: string
}

export interface TransfertData {
  evaluateurId: string
  note?: string
}

interface ActionFooterProps {
  candidatNom?: string
  candidatRef?: string
  evaluateurs?: Evaluateur[]
  categorieActuelle?: Categorie | null
  onCategorie?: (categorie: Categorie) => void
  onTransferer?: (data: TransfertData) => void
  onEnregistrerBrouillon?: () => void
  isSaving?: boolean
  isSaveDisabled?: boolean
  isTransferring?: boolean
}

export function ActionFooter({
  candidatNom = "ce candidat",
  candidatRef = "",
  evaluateurs = [],
  categorieActuelle,
  onCategorie,
  onTransferer,
  onEnregistrerBrouillon,
  isSaving = false,
  isSaveDisabled = false,
  isTransferring = false
}: ActionFooterProps) {
  const [categorieSelectionnee, setCategorieSelectionnee] = useState<Categorie | null>(null)
  const [dialogCategorieOuvert, setDialogCategorieOuvert] = useState(false)
  const [dialogTransfertOuvert, setDialogTransfertOuvert] = useState(false)

  // Handlers catégorisation
  const handleCategorieClick = (categorie: Categorie) => {
    setCategorieSelectionnee(categorie)
    setDialogCategorieOuvert(true)
  }

  const handleConfirmerCategorie = () => {
    if (categorieSelectionnee) {
      onCategorie?.(categorieSelectionnee)
    }
    setDialogCategorieOuvert(false)
    setCategorieSelectionnee(null)
  }

  const handleAnnulerCategorie = () => {
    setDialogCategorieOuvert(false)
    setCategorieSelectionnee(null)
  }

  const handleHorsProfil = () => {
    if (!onCategorie) return
    setCategorieSelectionnee("hors_profil")
    setDialogCategorieOuvert(true)
  }

  const handleConfirmerTransfert = (data: TransfertData) => {
    onTransferer?.(data)
    setDialogTransfertOuvert(false)
  }

  const handleAnnulerTransfert = () => {
    setDialogTransfertOuvert(false)
  }

  return (
    <>
      <div className="bg-card border-border flex-none border-t p-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col gap-3">
          {/* Ligne 1 : Catégories */}
          {onCategorie && (
            <div className="flex items-center justify-center gap-2">
              <span className="text-muted-foreground text-xs font-bold whitespace-nowrap uppercase">Catégoriser :</span>
              <GroupeBoutonsCategorie onCategorie={handleCategorieClick} categorieActuelle={categorieActuelle} />
            </div>
          )}

          {/* Ligne 2 : Actions secondaires */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {onCategorie && (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/30 dark:hover:bg-red-900/20"
                  onClick={handleHorsProfil}
                >
                  <UserX className="h-4 w-4" />
                  <span className="hidden sm:inline">Hors profil</span>
                </Button>
              )}
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="gap-1.5"
              onClick={onEnregistrerBrouillon}
              disabled={isSaving || isSaveDisabled}
            >
              <Save className="h-4 w-4" />
              <span className="hidden sm:inline">{isSaving ? "Enregistrement..." : "Enregistrer"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Dialog de confirmation catégorisation */}
      <DialogConfirmationCategorie
        ouvert={dialogCategorieOuvert}
        categorie={categorieSelectionnee}
        candidatNom={candidatNom}
        onConfirmer={handleConfirmerCategorie}
        onAnnuler={handleAnnulerCategorie}
      />

      {/* Dialog de transfert */}
      <DialogTransfert
        ouvert={dialogTransfertOuvert}
        candidatNom={candidatNom}
        candidatRef={candidatRef}
        evaluateurs={evaluateurs}
        isLoading={isTransferring}
        onConfirmer={handleConfirmerTransfert}
        onAnnuler={handleAnnulerTransfert}
      />
    </>
  )
}

// ============================================
// Composants internes
// ============================================

interface GroupeBoutonsCategorieProps {
  onCategorie?: (categorie: Categorie) => void
  categorieActuelle?: Categorie | null
}

function GroupeBoutonsCategorie({ onCategorie, categorieActuelle }: GroupeBoutonsCategorieProps) {
  const categorieStyles: Record<Categorie, { hover: string; active: string }> = {
    "oui++": {
      hover: "hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-900/20",
      active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
    },
    oui: {
      hover: "hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-900/20",
      active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
    },
    "peut-etre": {
      hover: "hover:bg-yellow-50 hover:text-yellow-700 dark:hover:bg-yellow-900/20",
      active: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
    },
    non: {
      hover: "hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20",
      active: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
    },
    hors_profil: { hover: "", active: "" }
  }

  return (
    <div className="border-input inline-flex overflow-hidden rounded-md border shadow-sm">
      {categorieOptions.map((categorie, index) => {
        const isActive = categorieActuelle === categorie
        const styles = categorieStyles[categorie]
        const disabled = !onCategorie
        return (
          <button
            key={categorie}
            onClick={() => onCategorie?.(categorie)}
            disabled={disabled}
            className={cn(
              "px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm",
              index > 0 && "border-input border-l",
              isActive
                ? styles.active
                : disabled
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-card hover:bg-accent " + styles.hover
            )}
          >
            {categorieLabels[categorie]}
          </button>
        )
      })}
    </div>
  )
}

// ============================================
// Dialog Catégorisation
// ============================================

interface DialogConfirmationCategorieProps {
  ouvert: boolean
  categorie: Categorie | null
  candidatNom: string
  onConfirmer: () => void
  onAnnuler: () => void
}

function DialogConfirmationCategorie({
  ouvert,
  categorie,
  candidatNom,
  onConfirmer,
  onAnnuler
}: DialogConfirmationCategorieProps) {
  if (!categorie) return null

  const isHorsProfil = categorie === "hors_profil"

  const categorieColorClasses: Record<Categorie, string> = {
    "oui++": "text-green-600",
    oui: "text-emerald-600",
    "peut-etre": "text-yellow-600",
    non: "text-red-600",
    hors_profil: "text-red-600"
  }

  return (
    <Dialog open={ouvert} onOpenChange={(open) => !open && onAnnuler()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isHorsProfil ? "Marquer comme hors profil" : "Confirmer la catégorisation"}</DialogTitle>
          <DialogDescription className="pt-2">
            {isHorsProfil ? (
              <>
                Êtes-vous sûr de vouloir marquer <strong>{candidatNom}</strong> comme{" "}
                <span className={cn("font-semibold", categorieColorClasses[categorie])}>hors profil</span>
                ?
                <br />
                <span className="mt-2 block text-xs">{categorieDescriptions[categorie]}</span>
              </>
            ) : (
              <>
                Êtes-vous sûr de vouloir catégoriser <strong>{candidatNom}</strong> en{" "}
                <span className={cn("font-semibold", categorieColorClasses[categorie])}>
                  {categorieLabels[categorie]}
                </span>
                ?
                <br />
                <span className="mt-2 block text-xs">{categorieDescriptions[categorie]}</span>
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onAnnuler}>
            Annuler
          </Button>
          <Button onClick={onConfirmer} className={cn(isHorsProfil && "bg-red-600 hover:bg-red-700")}>
            Confirmer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================
// Dialog Transfert
// ============================================

interface DialogTransfertProps {
  ouvert: boolean
  candidatNom: string
  candidatRef: string
  evaluateurs: Evaluateur[]
  isLoading?: boolean
  onConfirmer: (data: TransfertData) => void
  onAnnuler: () => void
}

function DialogTransfert({
  ouvert,
  candidatNom,
  candidatRef,
  evaluateurs,
  isLoading = false,
  onConfirmer,
  onAnnuler
}: DialogTransfertProps) {
  const [evaluateurSelectionne, setEvaluateurSelectionne] = useState("")
  const [note, setNote] = useState("")

  const handleConfirmer = () => {
    if (evaluateurSelectionne) {
      onConfirmer({
        evaluateurId: evaluateurSelectionne,
        note: note.trim() || undefined
      })
      // Reset form
      setEvaluateurSelectionne("")
      setNote("")
    }
  }

  const handleAnnuler = () => {
    setEvaluateurSelectionne("")
    setNote("")
    onAnnuler()
  }

  const formatEvaluateurLabel = (evaluateur: Evaluateur) => {
    const nomComplet = `${evaluateur.prenom} ${evaluateur.nom}`
    return evaluateur.role ? `${nomComplet} (${evaluateur.role})` : nomComplet
  }

  return (
    <Dialog open={ouvert} onOpenChange={(open) => !open && handleAnnuler()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
              <Forward className="text-primary h-5 w-5" />
            </div>
            <div className="flex-1">
              <DialogTitle>Transférer l&apos;évaluation</DialogTitle>
              <DialogDescription className="mt-1">
                Sélectionnez un collègue pour transférer l&apos;évaluation de <strong>{candidatNom}</strong>
                {candidatRef && <> (Réf. {candidatRef})</>}. Il sera notifié par email.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Sélection évaluateur */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              Assigner à un collègue
            </Label>
            <Select value={evaluateurSelectionne} onChange={(e) => setEvaluateurSelectionne(e.target.value)}>
              <option value="">Sélectionner un évaluateur...</option>
              {evaluateurs.map((evaluateur) => (
                <option key={evaluateur.id} value={evaluateur.id}>
                  {formatEvaluateurLabel(evaluateur)}
                </option>
              ))}
            </Select>
          </div>

          {/* Note optionnelle */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              Note interne <span className="font-normal">(Optionnel)</span>
            </Label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Raison du transfert..."
              rows={3}
              className="border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20 flex w-full resize-none rounded-lg border px-4 py-3 text-sm transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleAnnuler}>
            Annuler
          </Button>
          <Button onClick={handleConfirmer} disabled={!evaluateurSelectionne || isLoading}>
            {isLoading ? "Transfert en cours..." : "Confirmer le transfert"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
