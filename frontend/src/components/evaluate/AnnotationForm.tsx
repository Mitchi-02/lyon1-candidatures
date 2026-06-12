"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Edit3 } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { cn } from "@/lib/utils"

import { useUniversites, useNiveaux, useBilanRecommandations } from "@/api/hooks/usePublic"
import type { CandidatDetail, AnnotationUpdatePayload } from "@/api/types"

import {
  niveauCompetenceOptions,
  niveauLangueOptions,
  type NiveauCompetence,
} from "./types"

interface AnnotationFormProps {
  candidat: CandidatDetail | null
  onFormChange?: (data: AnnotationUpdatePayload) => void
}

export function AnnotationForm({ candidat, onFormChange }: AnnotationFormProps) {
  // Form state
  const [age, setAge] = useState<string>("")
  const [diplomeAnnee, setDiplomeAnnee] = useState<string>("")
  const [diplomeUniversiteId, setDiplomeUniversiteId] = useState<number | null>(null)
  const [diplomeFormation, setDiplomeFormation] = useState("")
  const [diplomeNiveauId, setDiplomeNiveauId] = useState<number | null>(null)
  const [diplomeMoyenne, setDiplomeMoyenne] = useState("")
  const [enCesure, setEnCesure] = useState(false)
  const [anneeUniversiteId, setAnneeUniversiteId] = useState<number | null>(null)
  const [anneeFormation, setAnneeFormation] = useState("")
  const [anneeNiveauId, setAnneeNiveauId] = useState<number | null>(null)
  const [rang, setRang] = useState("")
  const [moyenne, setMoyenne] = useState("")
  const [nbAbsencesInjustifiees, setNbAbsencesInjustifiees] = useState<string>("")
  const [niveauData, setNiveauData] = useState<string>("")
  const [niveauDev, setNiveauDev] = useState<string>("")
  const [niveauLangues, setNiveauLangues] = useState("")
  const [scoreGlobal, setScoreGlobal] = useState("")
  const [bilanRecommandationsId, setBilanRecommandationsId] = useState<number | null>(null)
  const [labelisation, setLabelisation] = useState(false)

  // Ref to track if we've initialized from candidat
  const initializedRef = useRef(false)

  // Reference data from API
  const { data: universites = [] } = useUniversites()
  const { data: niveaux = [] } = useNiveaux()
  const { data: bilanRecommandations = [] } = useBilanRecommandations()

  // Initialize form from candidat data
  useEffect(() => {
    if (!candidat || initializedRef.current) return
    initializedRef.current = true

    setAge(candidat.age != null ? String(candidat.age) : "")
    setDiplomeAnnee(candidat.diplome_annee != null ? String(candidat.diplome_annee) : "")
    setDiplomeUniversiteId(candidat.diplome_universite_id)
    setDiplomeFormation(candidat.diplome_formation ?? "")
    setDiplomeNiveauId(candidat.diplome_niveau_id)
    setDiplomeMoyenne(candidat.diplome_moyenne ?? "")
    setEnCesure(candidat.en_cesure ?? false)
    setAnneeUniversiteId(candidat.annee_universite_id)
    setAnneeFormation(candidat.annee_formation ?? "")
    setAnneeNiveauId(candidat.annee_niveau_id)
    setRang(candidat.rang ?? "")
    setMoyenne(candidat.moyenne ?? "")
    setNbAbsencesInjustifiees(candidat.nb_absences_injustifiees != null ? String(candidat.nb_absences_injustifiees) : "")
    setNiveauLangues(candidat.niveau_langues ?? "")
    setBilanRecommandationsId(candidat.bilan_recommandations_id)
    setLabelisation(candidat.labelisation === "oui")

    // Extract from caracteristiques
    const carac = candidat.caracteristiques as Record<string, unknown> | null
    if (carac) {
      setNiveauData((carac.niveau_data as string) ?? "")
      setNiveauDev((carac.niveau_dev as string) ?? "")
      setScoreGlobal((carac.score_global as string) ?? "")
    }
  }, [candidat])

  // Debounced form change callback
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const emitFormChange = useCallback(() => {
    if (!onFormChange) return

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      const payload: AnnotationUpdatePayload = {
        age: age ? parseInt(age, 10) : null,
        diplome_annee: diplomeAnnee ? parseInt(diplomeAnnee, 10) : null,
        diplome_universite_id: diplomeUniversiteId,
        diplome_formation: diplomeFormation || null,
        diplome_niveau_id: diplomeNiveauId,
        diplome_moyenne: diplomeMoyenne || null,
        en_cesure: enCesure,
        annee_universite_id: anneeUniversiteId,
        annee_formation: anneeFormation || null,
        annee_niveau_id: anneeNiveauId,
        rang: rang || null,
        moyenne: moyenne || null,
        nb_absences_injustifiees: nbAbsencesInjustifiees ? parseInt(nbAbsencesInjustifiees, 10) : null,
        niveau_langues: niveauLangues || null,
        bilan_recommandations_id: bilanRecommandationsId,
        labelisation: labelisation ? "oui" : null,
        caracteristiques: {
          ...(niveauData ? { niveau_data: niveauData } : {}),
          ...(niveauDev ? { niveau_dev: niveauDev } : {}),
          ...(scoreGlobal ? { score_global: scoreGlobal } : {}),
        },
      }

      onFormChange(payload)
    }, 500)
  }, [
    onFormChange, age, diplomeAnnee, diplomeUniversiteId, diplomeFormation,
    diplomeNiveauId, diplomeMoyenne, enCesure, anneeUniversiteId, anneeFormation,
    anneeNiveauId, rang, moyenne, nbAbsencesInjustifiees, niveauData, niveauDev,
    niveauLangues, scoreGlobal, bilanRecommandationsId, labelisation
  ])

  // Emit on any state change (after initialization)
  useEffect(() => {
    if (initializedRef.current) {
      emitFormChange()
    }
  }, [emitFormChange])

  // Map reference data to select options
  const universiteOptions = universites.map((u) => ({
    value: u.id,
    label: u.pays ? `${u.nom} (${u.pays})` : u.nom,
  }))

  const niveauSelectOptions = niveaux.map((n) => ({
    value: n.id,
    label: n.nom,
  }))

  const bilanOptions = bilanRecommandations.map((b) => ({
    value: b.id,
    label: b.nom,
  }))

  return (
    <div className="space-y-6">
      <EnTeteFormulaire />

      {/* Informations personnelles & Dernier diplôme */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-bold border-b border-border pb-2">
            Informations personnelles & Dernier diplôme
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <ChampFormulaire label="Âge">
              <Input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="ex: 23"
              />
            </ChampFormulaire>
            <ChampFormulaire label="Année d'obtention">
              <Input
                type="number"
                value={diplomeAnnee}
                onChange={(e) => setDiplomeAnnee(e.target.value)}
                placeholder="ex: 2023"
              />
            </ChampFormulaire>
            <ChampFormulaire label="Université" className="col-span-2">
              <SearchableSelect
                options={universiteOptions}
                value={diplomeUniversiteId}
                onChange={(v) => setDiplomeUniversiteId(v as number | null)}
                placeholder="Sélectionner une université"
                searchPlaceholder="Rechercher une université..."
                emptyMessage="Aucune université trouvée"
              />
            </ChampFormulaire>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ChampFormulaire label="Formation">
              <Input
                type="text"
                value={diplomeFormation}
                onChange={(e) => setDiplomeFormation(e.target.value)}
                placeholder="ex: Informatique"
              />
            </ChampFormulaire>
            <ChampFormulaire label="Niveau">
              <SearchableSelect
                options={niveauSelectOptions}
                value={diplomeNiveauId}
                onChange={(v) => setDiplomeNiveauId(v as number | null)}
                placeholder="Sélectionner un niveau"
                searchPlaceholder="Rechercher..."
                emptyMessage="Aucun niveau trouvé"
              />
            </ChampFormulaire>
            <ChampFormulaire label="Moyenne">
              <Input
                type="text"
                value={diplomeMoyenne}
                onChange={(e) => setDiplomeMoyenne(e.target.value)}
                placeholder="ex: 15/20 ou 3.8/4.0"
              />
            </ChampFormulaire>
          </div>
        </CardContent>
      </Card>

      {/* Année en cours */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex justify-between items-center border-b border-border pb-2 gap-4 flex-wrap">
            <CardTitle className="text-sm font-bold">Année en cours</CardTitle>
            <div className="flex items-center gap-2">
              <Checkbox
                id="en-cesure"
                checked={enCesure}
                onChange={(e) => setEnCesure(e.target.checked)}
              />
              <Label
                htmlFor="en-cesure"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer"
              >
                En césure
              </Label>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ChampFormulaire label="Université">
              <SearchableSelect
                options={universiteOptions}
                value={anneeUniversiteId}
                onChange={(v) => setAnneeUniversiteId(v as number | null)}
                placeholder="Sélectionner une université"
                searchPlaceholder="Rechercher une université..."
                emptyMessage="Aucune université trouvée"
              />
            </ChampFormulaire>
            <ChampFormulaire label="Formation">
              <Input
                type="text"
                value={anneeFormation}
                onChange={(e) => setAnneeFormation(e.target.value)}
                placeholder="Formation actuelle"
              />
            </ChampFormulaire>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ChampFormulaire label="Niveau">
              <SearchableSelect
                options={niveauSelectOptions}
                value={anneeNiveauId}
                onChange={(v) => setAnneeNiveauId(v as number | null)}
                placeholder="Sélectionner un niveau"
                searchPlaceholder="Rechercher..."
                emptyMessage="Aucun niveau trouvé"
              />
            </ChampFormulaire>
          </div>
        </CardContent>
      </Card>

      {/* Détails niveau & Compétences */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-bold border-b border-border pb-2">
            Détails niveau & Compétences linguistiques
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <ChampFormulaire label="Rang">
              <Input
                type="text"
                value={rang}
                onChange={(e) => setRang(e.target.value)}
                placeholder="ex: 5/120"
              />
            </ChampFormulaire>
            <ChampFormulaire label="Moyenne">
              <Input
                type="text"
                value={moyenne}
                onChange={(e) => setMoyenne(e.target.value)}
                placeholder="Moyenne actuelle"
              />
            </ChampFormulaire>
            <ChampFormulaire label="Absences injustifiées" className="col-span-2">
              <Input
                type="number"
                value={nbAbsencesInjustifiees}
                onChange={(e) => setNbAbsencesInjustifiees(e.target.value)}
                placeholder="0"
              />
            </ChampFormulaire>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <SelecteurNiveau
              label="Niveau Data"
              value={niveauData as NiveauCompetence}
              onChange={setNiveauData}
            />
            <SelecteurNiveau
              label="Niveau Dev"
              value={niveauDev as NiveauCompetence}
              onChange={setNiveauDev}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border pt-4">
            <ChampFormulaire label="Niveau langues">
              <Select
                value={niveauLangues}
                onChange={(e) => setNiveauLangues(e.target.value)}
              >
                <option value="">Sélectionner</option>
                {niveauLangueOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </ChampFormulaire>
            <ChampFormulaire label="Score global">
              <Input
                type="text"
                value={scoreGlobal}
                onChange={(e) => setScoreGlobal(e.target.value)}
                placeholder="ex: TOEIC 945"
              />
            </ChampFormulaire>
          </div>
        </CardContent>
      </Card>

      {/* Bilan & Recommandations */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-bold border-b border-border pb-2">
            Bilan & Recommandations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Bilan recommandation
            </Label>
            <div className="flex rounded-lg shadow-sm overflow-hidden border border-input">
              {bilanOptions.map((option, index) => (
                <button
                  key={option.value}
                  onClick={() => setBilanRecommandationsId(option.value as number)}
                  className={cn(
                    "flex-1 px-3 py-2.5 text-sm font-medium transition-all min-w-0",
                    bilanRecommandationsId === option.value
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-card text-foreground hover:bg-accent",
                    index > 0 && "border-l border-input"
                  )}
                >
                  <span className="truncate block">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center p-4 border border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10 dark:border-yellow-900/30 rounded-lg cursor-pointer hover:bg-yellow-100 dark:hover:bg-yellow-900/20 transition-colors">
            <Checkbox
              id="labelisation"
              checked={labelisation}
              onChange={(e) => setLabelisation(e.target.checked)}
            />
            <span className="ml-3 text-sm font-semibold text-yellow-800 dark:text-yellow-500">
              Candidat d&apos;excellence signalé par l&apos;ambassade
            </span>
          </label>
        </CardContent>
      </Card>

      <div className="h-6" />
    </div>
  )
}

function EnTeteFormulaire() {
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
        <Edit3 className="h-5 w-5 text-primary" />
        Annotation du candidat
      </h3>
    </div>
  )
}

// Reusable components

interface ChampFormulaireProps {
  label: string
  children: React.ReactNode
  className?: string
}

function ChampFormulaire({ label, children, className }: ChampFormulaireProps) {
  return (
    <div className={cn("space-y-2 min-w-0", className)}>
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </Label>
      {children}
    </div>
  )
}

interface SelecteurNiveauProps {
  label: string
  value: NiveauCompetence | string
  onChange: (niveau: string) => void
}

function SelecteurNiveau({ label, value, onChange }: SelecteurNiveauProps) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </Label>
      <div className="flex gap-1">
        {niveauCompetenceOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 py-2 px-2 text-xs font-medium rounded-md border transition-all min-w-0",
              value === option.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-input hover:bg-accent"
            )}
          >
            <span className="truncate block">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
