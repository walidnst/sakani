'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, XCircle, Loader } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import api from '@/lib/axios'

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Token manquant')
      return
    }

    const verify = async () => {
      try {
        await api.post('/auth/verify-email/', { token })
        setStatus('success')
        setMessage('Votre email a été vérifié avec succès !')
        setTimeout(() => router.push('/dashboard'), 3000)
      } catch (error: any) {
        setStatus('error')
        setMessage(error.response?.data?.error || 'Token invalide ou expiré')
      }
    }

    verify()
  }, [token, router])

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#2563EB]">Sakani</h1>
        </div>

        <Card className="border-none shadow-sm rounded-2xl">
          <CardContent className="p-8 text-center space-y-5">
            {status === 'loading' && (
              <>
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                  <Loader className="w-8 h-8 text-[#2563EB] animate-spin" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Vérification en cours...</h2>
                <p className="text-gray-500 text-sm">Veuillez patienter</p>
              </>
            )}

            {status === 'success' && (
              <>
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8 text-[#10B981]" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Email vérifié !</h2>
                <p className="text-gray-500 text-sm">{message}</p>
                <p className="text-gray-400 text-xs">Redirection automatique dans 3 secondes...</p>
                <Link href="/dashboard">
                  <Button className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white rounded-xl">
                    Aller au dashboard
                  </Button>
                </Link>
              </>
            )}

            {status === 'error' && (
              <>
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Erreur de vérification</h2>
                <p className="text-gray-500 text-sm">{message}</p>
                <div className="space-y-2">
                  <Link href="/dashboard">
                    <Button className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white rounded-xl">
                      Aller au dashboard
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader className="w-8 h-8 text-[#2563EB] animate-spin" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  )
}