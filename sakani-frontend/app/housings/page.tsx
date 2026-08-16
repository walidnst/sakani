'use client'
import FavoriteButton from '@/app/components/FavoriteButton'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { Search, MapPin, BedDouble, Home, Plus, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { Housing } from '@/lib/types'

export default function HousingsPage() {
  const t = useTranslations('housings')
  const [search, setSearch] = useState('')
  const [selectedCities, setSelectedCities] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<{ min: string; max: string; key: string } | null>(null)
  const [showFilters, setShowFilters] = useState(true)

  const CITIES = [
    { value: 'casablanca', label: t('cityCasablanca') },
    { value: 'rabat', label: t('cityRabat') },
    { value: 'marrakech', label: t('cityMarrakech') },
    { value: 'fes', label: t('cityFes') },
    { value: 'tanger', label: t('cityTanger') },
    { value: 'agadir', label: t('cityAgadir') },
    { value: 'beni_mellal', label: t('cityBeniMellal') },
  ]

  const TYPES = [
    { value: 'appartement', label: t('typeApartment') },
    { value: 'chambre', label: t('typeRoom') },
    { value: 'studio', label: t('typeStudio') },
    { value: 'villa', label: t('typeVilla') },
    { value: 'maison', label: t('typeHouse') },
  ]

  const PRICE_RANGES = [
    { key: 'priceUnder2000', label: t('priceUnder2000'), min: '', max: '2000' },
    { key: 'price2000to5000', label: t('price2000to5000'), min: '2000', max: '5000' },
    { key: 'price5000to10000', label: t('price5000to10000'), min: '5000', max: '10000' },
    { key: 'priceOver10000', label: t('priceOver10000'), min: '10000', max: '' },
  ]

  const toggleCity = (val: string) =>
    setSelectedCities((prev) => prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val])

  const toggleType = (val: string) =>
    setSelectedTypes((prev) => prev.includes(val) ? prev.filter((t) => t !== val) : [...prev, val])

  const clearAll = () => {
    setSelectedCities([])
    setSelectedTypes([])
    setPriceRange(null)
    setSearch('')
  }

  const { data, isLoading } = useQuery({
    queryKey: ['housings', search, selectedCities, selectedTypes, priceRange],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (selectedCities.length === 1) params.append('city', selectedCities[0])
      if (selectedTypes.length === 1) params.append('type', selectedTypes[0])
      if (priceRange?.min) params.append('min_price', priceRange.min)
      if (priceRange?.max) params.append('max_price', priceRange.max)
      const res = await api.get(`/housing/?${params.toString()}`)
      return res.data
    },
  })

  const housings: Housing[] = data?.results || []

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              {t('subtitleCount', { count: data?.count || 0 })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="gap-2 border-gray-200"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {t('filters')}
            </Button>
            <Link href="/housings/create">
              <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] gap-2 text-white">
                <Plus className="w-4 h-4" />
                {t('publish')}
              </Button>
            </Link>
          </div>
        </div>

        {/* Search bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder={t('searchPlaceholder')}
            className="pl-12 h-12 text-base border-gray-200 bg-white shadow-sm rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters */}
          {showFilters && (
            <aside className="w-64 flex-shrink-0 space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-gray-900">{t('filters')}</h2>
                  <button
                    onClick={clearAll}
                    className="text-sm text-[#2563EB] hover:underline"
                  >
                    {t('clearAll')}
                  </button>
                </div>

                {/* Cities */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">{t('city')}</h3>
                    {selectedCities.length > 0 && (
                      <button onClick={() => setSelectedCities([])} className="text-gray-400 hover:text-gray-600">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {CITIES.map((city) => (
                    <div key={city.value} className="flex items-center gap-2">
                      <Checkbox
                        id={city.value}
                        checked={selectedCities.includes(city.value)}
                        onCheckedChange={() => toggleCity(city.value)}
                        className="border-gray-300 data-[state=checked]:bg-[#2563EB] data-[state=checked]:border-[#2563EB]"
                      />
                      <Label htmlFor={city.value} className="text-sm text-gray-600 cursor-pointer">
                        {city.label}
                      </Label>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                {/* Price Range */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">{t('budget')}</h3>
                    {priceRange && (
                      <button onClick={() => setPriceRange(null)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {PRICE_RANGES.map((range) => (
                    <div key={range.key} className="flex items-center gap-2">
                      <Checkbox
                        id={range.key}
                        checked={priceRange?.key === range.key}
                        onCheckedChange={() =>
                          setPriceRange(
                            priceRange?.key === range.key ? null : { ...range }
                          )
                        }
                        className="border-gray-300 data-[state=checked]:bg-[#2563EB] data-[state=checked]:border-[#2563EB]"
                      />
                      <Label htmlFor={range.key} className="text-sm text-gray-600 cursor-pointer">
                        {range.label}
                      </Label>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                {/* Types */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">{t('propertyType')}</h3>
                    {selectedTypes.length > 0 && (
                      <button onClick={() => setSelectedTypes([])} className="text-gray-400 hover:text-gray-600">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {TYPES.map((type) => (
                    <div key={type.value} className="flex items-center gap-2">
                      <Checkbox
                        id={type.value}
                        checked={selectedTypes.includes(type.value)}
                        onCheckedChange={() => toggleType(type.value)}
                        className="border-gray-300 data-[state=checked]:bg-[#2563EB] data-[state=checked]:border-[#2563EB]"
                      />
                      <Label htmlFor={type.value} className="text-sm text-gray-600 cursor-pointer">
                        {type.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}

          {/* Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl h-72 animate-pulse shadow-sm" />
                ))}
              </div>
            ) : housings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                  <Home className="w-8 h-8 text-[#2563EB]" />
                </div>
                <h3 className="font-semibold text-gray-700 text-lg">{t('emptyTitle')}</h3>
                <p className="text-gray-400 text-sm mt-1 max-w-xs">
                  {t('emptyDesc')}
                </p>
                <Link href="/housings/create" className="mt-4">
                  <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] gap-2 text-white mt-2">
                    <Plus className="w-4 h-4" />
                    {t('publishFirst')}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {housings.map((housing) => (
                  <HousingCard key={housing.id} housing={housing} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function HousingCard({ housing }: { housing: Housing }) {
  const t = useTranslations('housings')
  const primaryImage = housing.images?.find((img) => img.is_primary)?.image_url

  return (
    <Link href={`/housings/${housing.id}`}>
      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group border-none shadow-sm rounded-2xl">
        {/* Image */}
        <div className="relative h-48 bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={housing.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Home className="w-14 h-14 text-blue-200" />
            </div>
          )}
          {/* Badges */}
          <div className="absolute top-3 left-3">
            <Badge className="bg-white/90 backdrop-blur text-[#2563EB] border-0 shadow-sm capitalize text-xs font-medium">
              {housing.type}
            </Badge>
          </div>

          {/* Favorite button */}
          <div className="absolute top-3 right-3">
            <FavoriteButton
              targetType="housing"
              targetId={housing.id}
              initialFavorited={housing.is_favorited}
              size="sm"
            />
          </div>

          <div className="absolute bottom-3 right-3">
            <div className="bg-[#2563EB] text-white text-sm font-bold px-3 py-1 rounded-xl shadow">
              {Number(housing.price).toLocaleString()} <span className="text-xs font-normal opacity-80">{t('perMonth')}</span>
            </div>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Title */}
          <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-[#2563EB] transition-colors text-base">
            {housing.title}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1 text-gray-400 text-xs mt-1.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-[#2563EB]" />
            <span className="capitalize font-medium text-gray-500">{housing.city}</span>
            <span className="mx-0.5">·</span>
            <span className="truncate">{housing.address}</span>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
            <div className="flex items-center gap-1.5 text-gray-500 text-xs">
              <BedDouble className="w-4 h-4 text-gray-400" />
              <span>{housing.rooms} {housing.rooms > 1 ? t('rooms') : t('room')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#2563EB] to-blue-400 flex items-center justify-center text-white text-xs font-semibold shadow-sm">
                {housing.owner.first_name[0].toUpperCase()}
              </div>
              <span className="text-xs text-gray-400">{housing.owner.first_name}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}