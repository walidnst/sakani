'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import api from '@/lib/axios'

const schema = z.object({
  password: z.string().min(8, 'Minimum 8 caractères'),
  password2: z.string(),
}).refine((data) => data.password === data.password2, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['password2'],
})

type FormData = z.infer<typeof schema>

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    if (!token) {
      toast.error('Token manquant')
      return
    }
    setLoading(true)
    try {
      await api.post('/auth/reset-password/', {
        token,
        password: data.password,
      })
      toast.success('Mot de passe réinitialisé !')
      router.push('/login')
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Erreur lors de la réinitialisation'
      toast.error(Array.isArray(msg) ? msg[0] : msg)
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Token invalide ou manquant</p>
        <Link href="/forgot-password">
          <Button className="mt-4 bg-[#2563EB]">Redemander un lien</Button>
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Nouveau mot de passe</Label>
        <Input
          type="password"
          placeholder="••••••••"
          className="border-gray-200"
          {...register('password')}
        />
        {errors.password && (
          <p className="text-red-500 text-xs">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Confirmer le mot de passe</Label>
        <Input
          type="password"
          placeholder="••••••••"
          className="border-gray-200"
          {...register('password2')}
        />
        {errors.password2 && (
          <p className="text-red-500 text-xs">{errors.password2.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white"
        disabled={loading}
      >
        {loading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
      </Button>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-[#2563EB] rounded-xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[#2563EB]">Sakani</h1>
        </div>

        <Card className="border-none shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle>Nouveau mot de passe</CardTitle>
            <CardDescription>Choisissez un nouveau mot de passe sécurisé</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div>Chargement...</div>}>
              <ResetPasswordForm />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}