'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { User, Mail, MapPin, GraduationCap, Wallet, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'

export default function ProfilePage() {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [loading, setLoading] = useState(false)

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await api.get('/auth/profile/')
      return res.data
    },
  })

  const { register, handleSubmit, setValue } = useForm({
    values: {
      city: profile?.city || '',
      university: profile?.university || '',
      age: profile?.age || '',
      bio: profile?.bio || '',
      budget: profile?.budget || '',
      gender: profile?.gender || '',
      smoker: profile?.smoker || false,
    },
  })

  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      await api.patch('/auth/profile/', data)
      toast.success('Profil mis à jour !')
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    } catch {
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
          <p className="text-gray-400 text-sm mt-1">Gérez vos informations personnelles</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — Avatar card */}
          <div className="space-y-4">
            <Card className="border-none shadow-sm rounded-2xl">
              <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2563EB] to-blue-400 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                  {user?.first_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900 text-lg">
                    {user?.first_name} {user?.last_name}
                  </h2>
                  <p className="text-gray-400 text-sm">{user?.email}</p>
                </div>
                <Badge className={`${user?.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-50 text-[#2563EB]'} border-0`}>
                  {user?.role === 'ADMIN' ? '👑 Admin' : '👤 Utilisateur'}
                </Badge>
                <Separator />
                <div className="w-full space-y-2 text-left">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Mail className="w-4 h-4 text-[#2563EB]" />
                    <span className="truncate">{user?.email}</span>
                  </div>
                  {profile?.city && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <MapPin className="w-4 h-4 text-[#2563EB]" />
                      <span className="capitalize">{profile.city}</span>
                    </div>
                  )}
                  {profile?.university && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <GraduationCap className="w-4 h-4 text-[#2563EB]" />
                      <span className="truncate">{profile.university}</span>
                    </div>
                  )}
                  {profile?.budget && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Wallet className="w-4 h-4 text-[#2563EB]" />
                      <span>{Number(profile.budget).toLocaleString()} MAD/mois</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="border-none shadow-sm rounded-2xl">
              <CardContent className="p-4 space-y-3">
                <h3 className="font-medium text-gray-700 text-sm">Membre depuis</h3>
                <p className="text-sm text-gray-500">
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : '—'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right — Edit form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              <Card className="border-none shadow-sm rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#2563EB]" />
                    Informations personnelles
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm text-gray-600">Prénom</Label>
                      <Input
                        value={user?.first_name || ''}
                        disabled
                        className="border-gray-200 bg-gray-50 text-gray-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-gray-600">Nom</Label>
                      <Input
                        value={user?.last_name || ''}
                        disabled
                        className="border-gray-200 bg-gray-50 text-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-gray-600">Email</Label>
                    <Input
                      value={user?.email || ''}
                      disabled
                      className="border-gray-200 bg-gray-50 text-gray-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm text-gray-600">Âge</Label>
                      <Input
                        type="number"
                        placeholder="25"
                        className="border-gray-200"
                        {...register('age')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-gray-600">Genre</Label>
                      <Select
                        defaultValue={profile?.gender}
                        onValueChange={(v) => setValue('gender', v)}
                      >
                        <SelectTrigger className="border-gray-200">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="M">Homme</SelectItem>
                          <SelectItem value="F">Femme</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#2563EB]" />
                    Localisation & Études
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-gray-600">Ville</Label>
                    <Select
                      defaultValue={profile?.city}
                      onValueChange={(v) => setValue('city', v)}
                    >
                      <SelectTrigger className="border-gray-200">
                        <SelectValue placeholder="Choisir une ville" />
                      </SelectTrigger>
                      <SelectContent>
                        {[
                          { value: 'casablanca', label: 'Casablanca' },
                          { value: 'rabat', label: 'Rabat' },
                          { value: 'marrakech', label: 'Marrakech' },
                          { value: 'fes', label: 'Fès' },
                          { value: 'tanger', label: 'Tanger' },
                          { value: 'agadir', label: 'Agadir' },
                          { value: 'beni_mellal', label: 'Beni Mellal' },
                        ].map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-gray-600">Université / École</Label>
                    <Input
                      placeholder="Ex: Université Hassan II"
                      className="border-gray-200"
                      {...register('university')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-gray-600">Budget mensuel (MAD)</Label>
                    <Input
                      type="number"
                      placeholder="3000"
                      className="border-gray-200"
                      {...register('budget')}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-base font-semibold text-gray-800">Bio & Préférences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-gray-600">Bio</Label>
                    <textarea
                      placeholder="Parlez de vous, vos habitudes, vos attentes..."
                      rows={3}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                      {...register('bio')}
                    />
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Checkbox
                      id="smoker"
                      defaultChecked={profile?.smoker}
                      onCheckedChange={(v) => setValue('smoker', v as boolean)}
                      className="border-gray-300 data-[state=checked]:bg-[#2563EB] data-[state=checked]:border-[#2563EB]"
                    />
                    <div>
                      <Label htmlFor="smoker" className="cursor-pointer font-medium text-sm">
                        Je suis fumeur
                      </Label>
                      <p className="text-xs text-gray-400">Visible sur votre profil</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button
                type="submit"
                className="w-full h-12 bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-base font-medium rounded-xl gap-2"
                disabled={loading}
              >
                <Save className="w-4 h-4" />
                {loading ? 'Sauvegarde...' : 'Sauvegarder le profil'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}