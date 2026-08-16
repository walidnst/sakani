'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import api from '@/lib/axios'
import { RoommatePost } from '@/lib/types'

interface RoommateFormProps {
  mode: 'create' | 'edit'
  initialData?: RoommatePost
  postId?: string | string[]
}

export default function RoommateForm({ mode, initialData, postId }: RoommateFormProps) {
  const router = useRouter()
  const t = useTranslations('roommateForm')
  const [loading, setLoading] = useState(false)
  const [smoker, setSmoker] = useState(initialData?.smoker_preference || false)

  const schema = z.object({
    title: z.string().min(5, t('errorTitle')),
    description: z.string().min(20, t('errorDescription')),
    city: z.string().min(1, t('errorCity')),
    budget: z.string().min(1, t('errorBudget')),
    gender_preference: z.string().min(1, t('errorGender')),
  })

  type FormData = z.infer<typeof schema>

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
          budget: String(initialData.budget),
          gender_preference: initialData.gender_preference,
        }
      : undefined,
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const payload = {
        ...data,
        smoker_preference: smoker,
        is_active: true,
      }

      if (mode === 'create') {
        await api.post('/roommates/', payload)
        toast.success(t('successCreate'))
        router.push('/roommates')
      } else {
        await api.patch(`/roommates/${postId}/`, payload)
        toast.success(t('successEdit'))
        router.push(`/roommates/${postId}`)
      }
    } catch {
      toast.error(mode === 'create' ? t('errorCreate') : t('errorEdit'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      <Card className="border-none shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-gray-800">{t('infoSection')}</CardTitle>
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
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent"
              {...register('description')}
            />
            {errors.description && <p className="text-red-500 text-xs">{errors.description.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-gray-800">{t('locationSection')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('city')}</Label>
              <Select
                defaultValue={initialData?.city}
                onValueChange={(v) => setValue('city', v)}
              >
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder={t('choose')} />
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
              <Label>{t('budgetLabel')}</Label>
              <Input
                type="number"
                placeholder={t('budgetPlaceholder')}
                className="border-gray-200"
                {...register('budget')}
              />
              {errors.budget && <p className="text-red-500 text-xs">{errors.budget.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-gray-800">{t('preferencesSection')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('genderPreference')}</Label>
            <Select
              defaultValue={initialData?.gender_preference}
              onValueChange={(v) => setValue('gender_preference', v)}
            >
              <SelectTrigger className="border-gray-200">
                <SelectValue placeholder={t('choose')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="M">{t('genderMale')}</SelectItem>
                <SelectItem value="F">{t('genderFemale')}</SelectItem>
                <SelectItem value="any">{t('genderAny')}</SelectItem>
              </SelectContent>
            </Select>
            {errors.gender_preference && <p className="text-red-500 text-xs">{errors.gender_preference.message}</p>}
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <Checkbox
              id="smoker"
              checked={smoker}
              onCheckedChange={(v) => setSmoker(v as boolean)}
              className="border-gray-300 data-[state=checked]:bg-[#10B981] data-[state=checked]:border-[#10B981]"
            />
            <div>
              <Label htmlFor="smoker" className="cursor-pointer font-medium">
                {t('smokerLabel')}
              </Label>
              <p className="text-xs text-gray-400">{t('smokerDesc')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button
        type="submit"
        className="w-full h-12 bg-[#10B981] hover:bg-[#059669] text-white text-base font-medium rounded-xl"
        disabled={loading}
      >
        {loading
          ? (mode === 'create' ? t('submitCreateLoading') : t('submitEditLoading'))
          : (mode === 'create' ? t('submitCreate') : t('submitEdit'))}
      </Button>
    </form>
  )
}