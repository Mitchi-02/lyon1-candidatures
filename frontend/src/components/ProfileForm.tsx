"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useSession } from "@/lib/hooks/useSession"
import { profileApi } from "@/api/endpoints/profile"
import type { ProfileUpdatePayload, PasswordChangePayload } from "@/api/types"

export function ProfileForm() {
  const { user, updateSession } = useSession()
  const [isUpdating, setIsUpdating] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const [profileData, setProfileData] = useState<ProfileUpdatePayload>({
    nom: "",
    prenom: "",
    email: "",
  })

  useEffect(() => {
    if (user) {
      setProfileData({
        nom: user.nom || "",
        prenom: user.prenom || "",
        email: user.email || "",
      })
    }
  }, [user])

  const [passwordData, setPasswordData] = useState<PasswordChangePayload>({
    current_password: "",
    new_password: "",
  })

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdating(true)
    setMessage(null)

    try {
      const response = await profileApi.update(profileData)
      updateSession({ token: localStorage.getItem("token") || "", user: response.data })
      setMessage({ type: "success", text: "Profil mis à jour avec succès" })
    } catch {
      setMessage({ type: "error", text: "Erreur lors de la mise à jour du profil" })
    } finally {
      setIsUpdating(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsChangingPassword(true)
    setPasswordMessage(null)

    try {
      await profileApi.changePassword(passwordData)
      setPasswordMessage({ type: "success", text: "Mot de passe mis à jour avec succès" })
      setPasswordData({ current_password: "", new_password: "" })
    } catch {
      setPasswordMessage({ type: "error", text: "Erreur lors du changement de mot de passe" })
    } finally {
      setIsChangingPassword(false)
    }
  }

  if (!user) return null

  const roleLabels: Record<string, string> = {
    admin: "Administrateur",
    responsable: "Responsable de Formation",
    evaluateur: "Évaluateur",
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informations du profil</CardTitle>
          <CardDescription>
            Rôle : {roleLabels[user.role.nom] || user.role.nom}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="nom" className="text-sm font-medium">
                  Nom
                </label>
                <Input
                  id="nom"
                  value={profileData.nom}
                  onChange={(e) => setProfileData({ ...profileData, nom: e.target.value })}
                  placeholder="Votre nom"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="prenom" className="text-sm font-medium">
                  Prénom
                </label>
                <Input
                  id="prenom"
                  value={profileData.prenom}
                  onChange={(e) => setProfileData({ ...profileData, prenom: e.target.value })}
                  placeholder="Votre prénom"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                placeholder="votre@email.com"
              />
            </div>
            {message && (
              <p className={`text-sm ${message.type === "success" ? "text-green-600" : "text-red-600"}`}>
                {message.text}
              </p>
            )}
            <Button type="submit" loading={isUpdating}>
              Mettre à jour le profil
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Changer le mot de passe</CardTitle>
          <CardDescription>
            Assurez-vous d&apos;utiliser un mot de passe fort
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="current_password" className="text-sm font-medium">
                Mot de passe actuel
              </label>
              <Input
                id="current_password"
                type="password"
                value={passwordData.current_password}
                onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="new_password" className="text-sm font-medium">
                Nouveau mot de passe
              </label>
              <Input
                id="new_password"
                type="password"
                value={passwordData.new_password}
                onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            {passwordMessage && (
              <p className={`text-sm ${passwordMessage.type === "success" ? "text-green-600" : "text-red-600"}`}>
                {passwordMessage.text}
              </p>
            )}
            <Button type="submit" loading={isChangingPassword}>
              Changer le mot de passe
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
