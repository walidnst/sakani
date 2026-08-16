'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { Heart, Home, Users, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Navbar from '@/app/dashboard/components/Navbar'
import FavoriteButton from '@/app/components/FavoriteButton'
import api from '@/lib/axios'
import { Favorite, PaginatedResponse } from '@/lib/types'

export default function FavoritesPage() {
  const t = useTranslations('favorites')
  const [removedIds, setRemovedIds] = useState<number[]>([])

  const { data, isLoading } = useQuery<PaginatedResponse<Favorite>>({
    queryKey: ['favorites'],
    queryFn: async () => {
      const res = await api.get('/favorites/')
      return res.data
    },
  })

  const favorites = (data?.results || []).filter((f) => !removedIds.includes(f.id))

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Heart className="w-6 h-6 text-red-500 fill-red-500" />
            {t('title')}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {favorites.length > 1
              ? t('itemCountPlural', { count: favorites.length })
              : t('itemCount', { count: favorites.length })}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-32 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="py-24 text-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Heart className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="font-semibold text-gray-700 text-lg">{t('emptyTitle')}</h3>
              <p className="text-gray-400 text-sm mt-1">
                {t('emptyDesc')}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {favorites.map((fav) => {
              const isHousing = fav.housing !== null
              const targetId = isHousing ? fav.housing! : fav.roommate_post!
              const title = isHousing ? fav.housing_title : fav.roommate_post_title
              const price = isHousing ? fav.housing_price : fav.roommate_post_budget
              const city = isHousing ? fav.housing_city : fav.roommate_post_city
              const link = isHousing ? `/housings/${targetId}` : `/roommates/${targetId}`
              const color = isHousing ? '#2563EB' : '#10B981'

              return (
                <Card key={fav.id} className="border-none shadow-sm rounded-2xl overflow-hidden">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <Badge
                        className="border-0 text-xs"
                        style={{ backgroundColor: `${color}15`, color }}
                      >
                        {isHousing ? <Home className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />}
                        {isHousing ? t('housing') : t('colocation')}
                      </Badge>
                      <FavoriteButton
                        targetType={isHousing ? 'housing' : 'roommate_post'}
                        targetId={targetId}
                        initialFavorited={true}
                        size="sm"
                        onToggle={(favorited) => {
                          if (!favorited) {
                            setRemovedIds((prev) => [...prev, fav.id])
                          }
                        }}
                      />
                    </div>

                    <Link href={link}>
                      <h3 className="font-semibold text-gray-900 hover:opacity-80 transition-opacity">
                        {title}
                      </h3>
                    </Link>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-gray-400 text-xs">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="capitalize">{city}</span>
                      </div>
                      <p className="font-bold text-sm" style={{ color }}>
                        {Number(price).toLocaleString()} MAD
                      </p>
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