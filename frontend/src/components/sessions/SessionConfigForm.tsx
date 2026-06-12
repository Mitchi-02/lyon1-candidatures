"use client"

import { Settings2, Calendar, CalendarClock, Clock, PlusCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { SessionTypeToggle, type SessionTypeValue } from "./SessionTypeToggle"

interface SessionConfigFormProps {
  sessionType: SessionTypeValue
  onSessionTypeChange: (value: SessionTypeValue) => void
  academicYear: string
  startDate: string
  onStartDateChange: (value: string) => void
  deadline: string
  onDeadlineChange: (value: string) => void
  onSubmit: () => void
  isSubmitting?: boolean
}

export function SessionConfigForm({
  sessionType,
  onSessionTypeChange,
  academicYear,
  startDate,
  onStartDateChange,
  deadline,
  onDeadlineChange,
  onSubmit,
  isSubmitting = false,
}: SessionConfigFormProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Settings2 className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl">Configuration de la session</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <form className="flex flex-1 flex-col gap-6">
          {/* Application Type */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-foreground">
              Type de candidature
            </label>
            <SessionTypeToggle
              value={sessionType}
              onChange={onSessionTypeChange}
            />
          </div>

          {/* Academic Year */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-foreground">
              Année académique
            </label>
            <Input
              type="text"
              value={academicYear}
              readOnly
              disabled
              icon={<Calendar className="h-5 w-5" />}
              className="cursor-not-allowed opacity-80"
            />
          </div>

          {/* Start Date */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-foreground">
              Date d'ouverture des soumissions
            </label>
            <Input
              type="datetime-local"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              icon={<CalendarClock className="h-5 w-5" />}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Date à laquelle les candidatures seront ouvertes.
            </p>
          </div>

          {/* Deadline */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-foreground">
              Date limite de soumission
            </label>
            <Input
              type="datetime-local"
              value={deadline}
              onChange={(e) => onDeadlineChange(e.target.value)}
              icon={<Clock className="h-5 w-5" />}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Les évaluations seront verrouillées après cette date.
            </p>
          </div>

          <div className="flex-1" />

          {/* Submit Button */}
          <Button
            type="button"
            className="mt-4 h-12 w-full shadow-md"
            onClick={onSubmit}
            disabled={isSubmitting}
          >
            <PlusCircle className="h-5 w-5" />
            <span>Créer la session</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
