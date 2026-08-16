'use client'
import FavoriteButton from '@/app/components/FavoriteButton'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { Search, Users, Plus, MapPin, Wallet, X, SlidersHorizontal, Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { RoommatePost } from '@/lib/types'

export default function RoommatesPage() {
  const t = useTranslations('roommates')
  const [search, setSearch] = useState('')
  const [selectedCities, setSelectedCities] = useState<string[]>([])
  const [selectedGenders, setSelectedGenders] = useState<string[]>([])
  const [budgetRange, setBudgetRange] = useState<{ min: string; max: string; key: string } | null>(null)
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

  const BUDGET_RANGES = [
    { key: 'budgetUnder1500', label: t('budgetUnder1500'), min: '', max: '1500' },
    { key: 'budget1500to3000', label: t('budget1500to3000'), min: '1500', max: '3000' },
    { key: 'budget3000to5000', label: t('budget3000to5000'), min: '3000', max: '5000' },
    { key: 'budgetOver5000', label: t('budgetOver5000'), min: '5000', max: '' },
  ]

  const GENDERS = [
    { value: 'M', label: t('genderMale') },
    { value: 'F', label: t('genderFemale') },
    { value: 'any', label: t('genderAny') },
  ]

  const toggleCity = (val: string) =>
    setSelectedCities((prev) => prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val])

  const toggleGender = (val: string) =>
    setSelectedGenders((prev) => prev.includes(val) ? prev.filter((g) => g !== val) : [...prev, val])

  const clearAll = () => {
    setSelectedCities([])
    setSelectedGenders([])
    setBudgetRange(null)
    setSearch('')
  }

  const { data, isLoading } = useQuery({
    queryKey: ['roommates', search, selectedCities, selectedGenders, budgetRange],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (selectedCities.length === 1) params.append('city', selectedCities[0])
      if (selectedGenders.length === 1) params.append('gender_preference', selectedGenders[0])
      if (budgetRange?.min) params.append('min_budget', budgetRange.min)
      if (budgetRange?.max) params.append('max_budget', budgetRange.max)
      const res = await api.get(`/roommates/?${params.toString()}`)
      return res.data
    },
  })

  const posts: RoommatePost[] = data?.results || []

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
            <p className="text-gray-400 text-sm mt-0.5">{t('subtitleCount', { count: data?.count || 0 })}</p>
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
            <Link href="/roommates/requests">
              <Button variant="outline" className="gap-2 border-gray-200">
                <Inbox className="w-4 h-4" />
                {t('myRequests')}
              </Button>
            </Link>
            <Link href="/roommates/create">
              <Button className="bg-[#10B981] hover:bg-[#059669] gap-2 text-white">
                <Plus className="w-4 h-4" />
                {t('publish')}
              </Button>
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder={t('searchPlaceholder')}
            className="pl-12 h-12 text-base border-gray-200 bg-white shadow-sm rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          {showFilters && (
            <aside className="w-64 flex-shrink-0">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">{t('filters')}</h2>
                  <button onClick={clearAll} className="text-sm text-[#10B981] hover:underline">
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
                        id={`city-${city.value}`}
                        checked={selectedCities.includes(city.value)}
                        onCheckedChange={() => toggleCity(city.value)}
                        className="border-gray-300 data-[state=checked]:bg-[#10B981] data-[state=checked]:border-[#10B981]"
                      />
                      <Label htmlFor={`city-${city.value}`} className="text-sm text-gray-600 cursor-pointer">
                        {city.label}
                      </Label>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Budget */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">{t('budget')}</h3>
                    {budgetRange && (
                      <button onClick={() => setBudgetRange(null)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {BUDGET_RANGES.map((range) => (
                    <div key={range.key} className="flex items-center gap-2">
                      <Checkbox
                        id={range.key}
                        checked={budgetRange?.key === range.key}
                        onCheckedChange={() =>
                          setBudgetRange(budgetRange?.key === range.key ? null : { ...range })
                        }
                        className="border-gray-300 data-[state=checked]:bg-[#10B981] data-[state=checked]:border-[#10B981]"
                      />
                      <Label htmlFor={range.key} className="text-sm text-gray-600 cursor-pointer">
                        {range.label}
                      </Label>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Gender */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-700">{t('genderPreference')}</h3>
                  {GENDERS.map((g) => (
                    <div key={g.value} className="flex items-center gap-2">
                      <Checkbox
                        id={`gender-${g.value}`}
                        checked={selectedGenders.includes(g.value)}
                        onCheckedChange={() => toggleGender(g.value)}
                        className="border-gray-300 data-[state=checked]:bg-[#10B981] data-[state=checked]:border-[#10B981]"
                      />
                      <Label htmlFor={`gender-${g.value}`} className="text-sm text-gray-600 cursor-pointer">
                        {g.label}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl h-48 animate-pulse shadow-sm" />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-[#10B981]" />
                </div>
                <h3 className="font-semibold text-gray-700 text-lg">{t('emptyTitle')}</h3>
                <p className="text-gray-400 text-sm mt-1">{t('emptyDesc')}</p>
                <Link href="/roommates/create" className="mt-4">
                  <Button className="bg-[#10B981] hover:bg-[#059669] gap-2 text-white mt-2">
                    <Plus className="w-4 h-4" />
                    {t('publishFirst')}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {posts.map((post) => (
                  <RoommateCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function RoommateCard({ post }: { post: RoommatePost }) {
  const t = useTranslations('roommates')
  const genderLabel = post.gender_preference === 'M' ? t('genderMale') : post.gender_preference === 'F' ? t('genderFemale') : t('genderAny')
  const genderColor = post.gender_preference === 'M' ? 'bg-blue-50 text-blue-600' : post.gender_preference === 'F' ? 'bg-pink-50 text-pink-600' : 'bg-gray-50 text-gray-600'

  return (
    <Link href={`/roommates/${post.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer group border-none shadow-sm rounded-2xl">
        <CardContent className="p-5 space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-[#10B981] transition-colors flex-1">
              {post.title}
            </h3>
            <div className="flex items-start gap-2 flex-shrink-0">
              <div className="text-right">
                <p className="text-lg font-bold text-[#10B981]">
                  {Number(post.budget).toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">{t('perMonth')}</p>
              </div>
              <FavoriteButton
                targetType="roommate_post"
                targetId={post.id}
                initialFavorited={post.is_favorited}
                size="sm"
              />
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-500 line-clamp-2">{post.description}</p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            <span className="flex items-center gap-1 text-xs bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full">
              <MapPin className="w-3 h-3" />
              <span className="capitalize">{post.city}</span>
            </span>
            <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${genderColor}`}>
              {genderLabel}
            </span>
            {post.smoker_preference && (
              <span className="text-xs bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full">
                {t('smokerOk')}
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-50">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#10B981] to-emerald-400 flex items-center justify-center text-white text-xs font-semibold">
                {post.owner.first_name[0].toUpperCase()}
              </div>
              <span className="text-xs text-gray-500">{post.owner.first_name} {post.owner.last_name}</span>
            </div>
            <span className="text-xs text-gray-400">
              {new Date(post.created_at).toLocaleDateString('fr-FR')}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}