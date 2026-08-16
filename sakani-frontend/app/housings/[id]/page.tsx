'use client'

import ReportButton from '@/app/components/ReportButton'
import { useQuery } from '@tanstack/react-query'
import { useTranslations, useFormatter } from 'next-intl'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, BedDouble, Home, User, MessageCircle, Calendar, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { Housing } from '@/lib/types'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'

export default function HousingDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user } = useAuthStore()
  const t = useTranslations('housingDetail')

  const { data: housing, isLoading } = useQuery<Housing>({
    queryKey: ['housing', id],
    queryFn: async () => {
      const res = await api.get(`/housing/${id}/`)
      return res.data
    },
  })

  const handleContact = async () => {
    if (!housing) return
    try {
      const res = await api.post('/messages/conversations/create/', {
        user_id: housing.owner.id,
      })
      router.push(`/messages?conversation=${res.data.id}`)
    } catch {
      toast.error(t('contactError'))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-80 bg-gray-200 rounded-2xl" />
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    )
  }

  if (!housing) return null

  const primaryImage = housing.images?.find((img) => img.is_primary)?.image_url
  const isOwner = user?.id === housing.owner?.id

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Back */}
        <Link href="/housings">
          <Button variant="ghost" className="gap-2 mb-6 text-gray-500 hover:text-gray-900 -ml-2">
            <ArrowLeft className="w-4 h-4" />
            {t('back')}
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — Main content */}
          <div className="lg:col-span-2 space-y-6">

            {/* Image */}
            <div className="relative h-80 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl overflow-hidden">
              {primaryImage ? (
                <img
                  src={primaryImage}
                  alt={housing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Home className="w-20 h-20 text-blue-200" />
                </div>
              )}
              <div className="absolute top-4 left-4 flex gap-2">
                <Badge className="bg-white/90 backdrop-blur text-[#2563EB] border-0 shadow capitalize">
                  {housing.type}
                </Badge>
                {housing.available && (
                  <Badge className="bg-[#10B981]/90 backdrop-blur text-white border-0 shadow">
                    {t('available')}
                  </Badge>
                )}
              </div>
            </div>

            {/* Other images */}
            {housing.images && housing.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {housing.images.filter(img => !img.is_primary).map((img) => (
                  <div key={img.id} className="h-20 rounded-xl overflow-hidden bg-gray-100">
                    <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {/* Title & Info */}
            <Card className="border-none shadow-sm rounded-2xl">
              <CardContent className="p-6 space-y-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{housing.title}</h1>
                  <div className="flex items-center gap-2 mt-2 text-gray-500">
                    <MapPin className="w-4 h-4 text-[#2563EB]" />
                    <span className="capitalize font-medium text-gray-700">{housing.city}</span>
                    <span>·</span>
                    <span>{housing.address}</span>
                  </div> 
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-50">
                  <div className="text-center">
                    <BedDouble className="w-5 h-5 text-[#2563EB] mx-auto mb-1" />
                    <p className="text-sm font-semibold text-gray-900">{housing.rooms}</p>
                    <p className="text-xs text-gray-400">{housing.rooms > 1 ? t('roomsPlural') : t('rooms')}</p>
                  </div>
                  <div className="text-center">
                    <Home className="w-5 h-5 text-[#2563EB] mx-auto mb-1" />
                    <p className="text-sm font-semibold text-gray-900 capitalize">{housing.type}</p>
                    <p className="text-xs text-gray-400">{t('type')}</p>
                  </div>
                  <div className="text-center">
                    <CheckCircle className="w-5 h-5 text-[#10B981] mx-auto mb-1" />
                    <p className="text-sm font-semibold text-gray-900">
                      {housing.available ? t('yes') : t('no')}
                    </p>
                    <p className="text-xs text-gray-400">{t('availableLabel')}</p>
                  </div>
                </div>

                <div>
                  <h2 className="font-semibold text-gray-900 mb-2">{t('description')}</h2>
                  <p className="text-gray-600 leading-relaxed text-sm">{housing.description}</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{t('publishedOn', { date: new Date(housing.created_at).toLocaleDateString('fr-FR') })}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right — Sidebar */}
          <div className="space-y-4">

            {/* Price */}
            <Card className="border-none shadow-sm rounded-2xl bg-[#2563EB] text-white">
              <CardContent className="p-6 text-center">
                <p className="text-blue-100 text-sm mb-1">{t('monthlyRent')}</p>
                <p className="text-4xl font-bold">
                  {Number(housing.price).toLocaleString()}
                </p>
                <p className="text-blue-200 text-sm mt-1">{t('perMonth')}</p>
              </CardContent>
            </Card>

            {/* Owner */}
            <Card className="border-none shadow-sm rounded-2xl">
              <CardContent className="p-5 space-y-4">
                <h3 className="font-semibold text-gray-900">{t('owner')}</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2563EB] to-blue-400 flex items-center justify-center text-white font-bold text-lg shadow">
                    {housing.owner.first_name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {housing.owner.first_name} {housing.owner.last_name}
                    </p>
                    <p className="text-xs text-gray-400">{housing.owner.email}</p>
                  </div>
                </div>

                {!isOwner ? (
                  <Button
                    onClick={handleContact}
                    className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white gap-2 rounded-xl"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t('contactOwner')}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Badge className="w-full justify-center bg-blue-50 text-[#2563EB] border-0 py-1.5">
                      {t('yourListing')}
                    </Badge>

                    <Link href={`/housings/${housing.id}/edit`}>
                      <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl">
                        ✏️ {t('edit')}
                      </Button>
                    </Link>

                    <Button
                      variant="outline"
                      className="w-full border-red-200 text-red-500 hover:bg-red-50 rounded-xl"
                      onClick={async () => {
                        const confirmed = window.confirm(t('deleteConfirm'))
                        if (!confirmed) return

                        try {
                          await api.delete(`/housing/${housing.id}/`)
                          toast.success(t('deleteSuccess'))
                          router.push("/housings")
                        } catch {
                          toast.error(t('deleteError'))
                        }
                      }}
                    >
                      🗑 {t('delete')}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {!isOwner && (
              <div className="text-center">
                <ReportButton targetType="housing" targetId={housing.id} />
              </div>
            )}

            {/* Tips */}
            <Card className="border-none shadow-sm rounded-2xl bg-amber-50 border-amber-100">
              <CardContent className="p-4">
                <p className="text-xs text-amber-700 font-medium mb-1">💡 {t('tipTitle')}</p>
                <p className="text-xs text-amber-600">
                  {t('tipText')}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}