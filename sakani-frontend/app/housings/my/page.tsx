'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { Plus, MapPin, BedDouble, Home, Pencil, Trash2, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { Housing } from '@/lib/types'
import { toast } from 'sonner'

export default function MyHousingsPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['my-housings'],
    queryFn: async () => {
      const res = await api.get('/housing/my/')
      return res.data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/housing/${id}/`)
    },
    onSuccess: () => {
      toast.success('Annonce supprimée')
      queryClient.invalidateQueries({ queryKey: ['my-housings'] })
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  })

  const housings: Housing[] = data?.results || data || []

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mes annonces</h1>
            <p className="text-gray-400 text-sm mt-1">
              {housings.length} annonce{housings.length > 1 ? 's' : ''} publiée{housings.length > 1 ? 's' : ''}
            </p>
          </div>
          <Link href="/housings/create">
            <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] text-white gap-2">
              <Plus className="w-4 h-4" />
              Nouvelle annonce
            </Button>
          </Link>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-32 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : housings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Home className="w-8 h-8 text-[#2563EB]" />
            </div>
            <h3 className="font-semibold text-gray-700 text-lg">Aucune annonce</h3>
            <p className="text-gray-400 text-sm mt-1">Publiez votre première annonce</p>
            <Link href="/housings/create" className="mt-4">
              <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] text-white gap-2">
                <Plus className="w-4 h-4" />
                Publier une annonce
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {housings.map((housing) => {
              const primaryImage = housing.images?.find((img) => img.is_primary)?.image_url
              return (
                <Card key={housing.id} className="border-none shadow-sm rounded-2xl overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 p-4">
                      {/* Image */}
                      <div className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
                        {primaryImage ? (
                          <img src={primaryImage} alt={housing.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Home className="w-8 h-8 text-blue-200" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-gray-900 truncate">{housing.title}</h3>
                          <Badge className={`flex-shrink-0 border-0 ${housing.available ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-500'}`}>
                            {housing.available ? 'Disponible' : 'Indisponible'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 text-xs mt-1">
                          <MapPin className="w-3 h-3" />
                          <span className="capitalize">{housing.city}</span>
                          <span className="mx-1">·</span>
                          <span>{housing.address}</span>
                        </div>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-[#2563EB] font-bold text-sm">
                            {Number(housing.price).toLocaleString()} MAD/mois
                          </span>
                          <div className="flex items-center gap-1 text-gray-400 text-xs">
                            <BedDouble className="w-3.5 h-3.5" />
                            <span>{housing.rooms} chambre{housing.rooms > 1 ? 's' : ''}</span>
                          </div>
                          <Badge className="bg-blue-50 text-[#2563EB] border-0 text-xs capitalize">
                            {housing.type}
                          </Badge>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Link href={`/housings/${housing.id}`}>
                          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-[#2563EB] rounded-xl">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Link href={`/housings/${housing.id}/edit`}>
                          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-amber-500 rounded-xl">
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-gray-400 hover:text-red-500 rounded-xl"
                          onClick={() => {
                            if (confirm('Supprimer cette annonce ?')) {
                              deleteMutation.mutate(housing.id)
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}