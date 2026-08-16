'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { Upload, X } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import api from '@/lib/axios'
import { Housing } from '@/lib/types'

interface HousingFormProps {
  mode: 'create' | 'edit'
  initialData?: Housing
  housingId?: string | string[]
}

export default function HousingForm({ mode, initialData, housingId }: HousingFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const t = useTranslations('housingForm')
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [existingImages, setExistingImages] = useState(initialData?.images || [])

  const schema = z.object({
    title: z.string().min(5, t('errorTitle')),
    description: z.string().min(20, t('errorDescription')),
    city: z.string().min(1, t('errorCity')),
    address: z.string().min(5, t('errorAddress')),
    price: z.string().min(1, t('errorPrice')),
    rooms: z.string().min(1, t('errorRooms')),
    type: z.string().min(1, t('errorType')),
  })

  type FormData = z.infer<typeof schema>

  const TYPES = [
    { value: 'appartement', label: t('typeApartment') },
    { value: 'chambre', label: t('typeRoom') },
    { value: 'studio', label: t('typeStudio') },
    { value: 'villa', label: t('typeVilla') },
    { value: 'maison', label: t('typeHouse') },
  ]

  const CITIES = [
    { value: 'casablanca', label: t('cityCasablanca') },
    { value: 'rabat', label: t('cityRabat') },
    { value: 'marrakech', label: t('cityMarrakech') },
    { value: 'fes', label: t('cityFes') },
    { value: 'tanger', label: t('cityTanger') },
    { value: 'agadir', label: t('cityAgadir') },
    { value: 'beni_mellal', label: t('cityBeniMellal') },
  ]

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          description: initialData.description,
          city: initialData.city,
          address: initialData.address,
          price: String(initialData.price),
          rooms: String(initialData.rooms),
          type: initialData.type,
        }
      : undefined,
  })

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setImages((prev) => [...prev, ...files])
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => setPreviews((prev) => [...prev, e.target?.result as string])
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleDeleteExistingImage = async (imageId: number) => {
    if (!housingId) return
    const confirmed = window.confirm('Supprimer cette photo ?')
    if (!confirmed) return

    try {
      await api.delete(`/housing/${housingId}/images/${imageId}/`)
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId))
      queryClient.invalidateQueries({ queryKey: ['housing', housingId] })
      toast.success('Photo supprimée')
    } catch {
      toast.error('Erreur lors de la suppression de la photo')
    }
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('title', data.title)
      formData.append('description', data.description)
      formData.append('city', data.city)
      formData.append('address', data.address)
      formData.append('price', data.price)
      formData.append('rooms', data.rooms)
      formData.append('type', data.type)

      if (mode === 'create') {
        formData.append('available', 'true')
        images.forEach((img) => formData.append('images', img))

        await api.post('/housing/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        toast.success(t('successCreate'))
        router.push('/housings')
      } else {
        await api.patch(`/housing/${housingId}/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        if (images.length > 0) {
          const imagesFormData = new FormData()
          images.forEach((img) => imagesFormData.append('images', img))

          await api.post(`/housing/${housingId}/images/`, imagesFormData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          })
        }

        queryClient.invalidateQueries({ queryKey: ['housing', housingId] })
        toast.success(t('successEdit'))
        router.push(`/housings/${housingId}`)
      }
    } catch {
      toast.error(mode === 'create' ? t('errorCreate') : t('errorEdit'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

      {/* Infos de base */}
      <Card className="border-none shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-gray-800">{t('generalInfo')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('titleLabel')}</Label>
            <Input
              placeholder={t('titlePlaceholder')}
              className="border-gray-200"
              {...register('title')}
            />
            {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>{t('descriptionLabel')}</Label>
            <textarea
              placeholder={t('descriptionPlaceholder')}
              rows={4}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              {...register('description')}
            />
            {errors.description && <p className="text-red-500 text-xs">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('propertyType')}</Label>
              <Select
                defaultValue={initialData?.type}
                onValueChange={(v) => setValue('type', v)}
              >
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder={t('selectPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value} className="capitalize">{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.type && <p className="text-red-500 text-xs">{errors.type.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>{t('rooms')}</Label>
              <Input
                type="number"
                min={1}
                placeholder="1"
                className="border-gray-200"
                {...register('rooms')}
              />
              {errors.rooms && <p className="text-red-500 text-xs">{errors.rooms.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Localisation */}
      <Card className="border-none shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-gray-800">{t('location')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('city')}</Label>
            <Select
              defaultValue={initialData?.city}
              onValueChange={(v) => setValue('city', v)}
            >
              <SelectTrigger className="border-gray-200">
                <SelectValue placeholder={t('chooseCity')} />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.city && <p className="text-red-500 text-xs">{errors.city.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>{t('address')}</Label>
            <Input
              placeholder={t('addressPlaceholder')}
              className="border-gray-200"
              {...register('address')}
            />
            {errors.address && <p className="text-red-500 text-xs">{errors.address.message}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Prix */}
      <Card className="border-none shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-gray-800">{t('price')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>{t('monthlyRent')}</Label>
            <div className="relative">
              <Input
                type="number"
                placeholder={t('pricePlaceholder')}
                className="border-gray-200 pr-20"
                {...register('price')}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">
                {t('perMonth')}
              </span>
            </div>
            {errors.price && <p className="text-red-500 text-xs">{errors.price.message}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Photos */}
      <Card className="border-none shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-gray-800">{t('photos')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">

          {/* Images existantes (mode édition uniquement) */}
          {mode === 'edit' && existingImages.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-gray-400">{t('currentPhotos')}</Label>
              <div className="grid grid-cols-3 gap-3">
                {existingImages.map((img) => (
                  <div key={img.id} className="relative group">
                    <img
                      src={img.image_url}
                      alt=""
                      className="w-full h-24 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingImage(img.id)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {img.is_primary && (
                      <span className="absolute bottom-1 left-1 text-xs bg-[#2563EB] text-white px-1.5 py-0.5 rounded-md">
                        {t('primary')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload de nouvelles images — création ET édition */}
          <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#2563EB] hover:bg-blue-50 transition-colors">
            <Upload className="w-8 h-8 text-gray-300 mb-2" />
            <span className="text-sm text-gray-400">
              {mode === 'edit' ? t('addPhotosEdit') : t('addPhotosCreate')}
            </span>
            <span className="text-xs text-gray-300 mt-1">{t('photoFormats')}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleImages}
            />
          </label>

          {previews.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {previews.map((preview, i) => (
                <div key={i} className="relative group">
                  <img
                    src={preview}
                    alt=""
                    className="w-full h-24 object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {mode === 'create' && i === 0 && (
                    <span className="absolute bottom-1 left-1 text-xs bg-[#2563EB] text-white px-1.5 py-0.5 rounded-md">
                      {t('primary')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      <Button
        type="submit"
        className="w-full h-12 bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-base font-medium rounded-xl"
        disabled={loading}
      >
        {loading
          ? (mode === 'create' ? t('submitCreateLoading') : t('submitEditLoading'))
          : (mode === 'create' ? t('submitCreate') : t('submitEdit'))}
      </Button>
    </form>
  )
}