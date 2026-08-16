import Link from 'next/link'
import { Home, Users, MessageCircle, ArrowRight, MapPin, Shield, Zap, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
                <Home className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-[#2563EB]">Sakani</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" className="text-gray-600 hover:text-[#2563EB]">
                  Se connecter
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] text-white rounded-xl">
                  S&apos;inscrire gratuitement
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="bg-blue-50 text-[#2563EB] border-0 mb-6 px-4 py-1.5 text-sm font-medium">
              🇲🇦 La plateforme #1 au Maroc
            </Badge>
            <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
              Trouvez votre
              <span className="text-[#2563EB]"> logement </span>
              idéal au Maroc
            </h1>
            <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              Sakani connecte étudiants et jeunes professionnels avec des logements et
              colocataires dans toutes les villes du Maroc.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] text-white h-14 px-8 text-lg rounded-2xl gap-2 shadow-lg shadow-blue-200">
                  Commencer gratuitement
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" className="h-14 px-8 text-lg rounded-2xl border-gray-200 gap-2">
                  Voir les annonces
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mt-16">
              {[
                { value: '500+', label: 'Logements disponibles' },
                { value: '1 200+', label: 'Utilisateurs actifs' },
                { value: '12', label: 'Villes couvertes' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-3xl font-bold text-[#2563EB]">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative circles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-100 rounded-full blur-3xl opacity-30 -z-10" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-30 -z-10" />
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              Une plateforme complète pour trouver un logement, un colocataire et communiquer en temps réel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Home,
                title: 'Logements',
                description: 'Parcourez des centaines d\'annonces vérifiées — appartements, studios, chambres et villas dans toutes les villes.',
                color: 'bg-blue-50',
                iconColor: 'text-[#2563EB]',
                badge: 'Populaire',
                badgeColor: 'bg-blue-50 text-[#2563EB]',
              },
              {
                icon: Users,
                title: 'Colocataires',
                description: 'Trouvez le colocataire idéal selon vos préférences — budget, ville, genre et habitudes de vie.',
                color: 'bg-emerald-50',
                iconColor: 'text-[#10B981]',
                badge: 'Nouveau',
                badgeColor: 'bg-emerald-50 text-[#10B981]',
              },
              {
                icon: MessageCircle,
                title: 'Chat en temps réel',
                description: 'Contactez directement les propriétaires et colocataires via notre messagerie instantanée sécurisée.',
                color: 'bg-purple-50',
                iconColor: 'text-purple-600',
                badge: 'Sécurisé',
                badgeColor: 'bg-purple-50 text-purple-600',
              },
            ].map((feature) => {
              const Icon = feature.icon
              return (
                <Card key={feature.title} className="border-none shadow-sm hover:shadow-lg transition-all duration-300 rounded-2xl group">
                  <CardContent className="p-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center`}>
                        <Icon className={`w-7 h-7 ${feature.iconColor}`} />
                      </div>
                      <Badge className={`${feature.badgeColor} border-0 text-xs`}>
                        {feature.badge}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                    <p className="text-gray-500 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-gray-500 text-lg">En 3 étapes simples</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-[#2563EB] to-[#10B981]" />

            {[
              {
                step: '01',
                title: 'Créez votre compte',
                description: 'Inscription gratuite en moins de 2 minutes. Pas de carte bancaire requise.',
                icon: Shield,
                color: 'bg-[#2563EB]',
              },
              {
                step: '02',
                title: 'Cherchez ou publiez',
                description: 'Parcourez les annonces ou publiez votre propre offre de logement.',
                icon: MapPin,
                color: 'bg-[#10B981]',
              },
              {
                step: '03',
                title: 'Contactez & installez-vous',
                description: 'Chattez directement avec le propriétaire et trouvez votre chez-vous.',
                icon: Zap,
                color: 'bg-purple-600',
              },
            ].map((step) => {
              const Icon = step.icon
              return (
                <div key={step.step} className="text-center relative">
                  <div className={`w-24 h-24 ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                    <Icon className="w-10 h-10 text-white" />
                  </div>
                  <span className="text-6xl font-black text-gray-100 absolute -top-4 left-1/2 -translate-x-1/2 -z-10">
                    {step.step}
                  </span>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-500">{step.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Cities */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Disponible dans toutes les grandes villes
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger',
              'Agadir', 'Meknès', 'Oujda', 'Kénitra', 'Tétouan', 'Beni Mellal',
            ].map((city) => (
              <div
                key={city}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 hover:bg-blue-50 hover:text-[#2563EB] rounded-full text-gray-600 font-medium transition-colors cursor-pointer border border-gray-100 hover:border-blue-100"
              >
                <MapPin className="w-4 h-4" />
                {city}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Ce que disent nos utilisateurs
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Youssef Alami',
                city: 'Casablanca',
                text: 'J\'ai trouvé mon appartement en moins d\'une semaine ! La plateforme est simple et efficace.',
                rating: 5,
              },
              {
                name: 'Fatima Zahra',
                city: 'Rabat',
                text: 'Sakani m\'a aidé à trouver une colocataire sympa pour partager mon appartement près de l\'université.',
                rating: 5,
              },
              {
                name: 'Mehdi Benali',
                city: 'Marrakech',
                text: 'Le chat en temps réel est super pratique pour contacter les propriétaires rapidement.',
                rating: 5,
              },
            ].map((testimonial) => (
              <Card key={testimonial.name} className="border-none shadow-sm rounded-2xl">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 leading-relaxed">&ldquo;{testimonial.text}&rdquo;</p>
                  <div className="flex items-center gap-3 pt-2 border-t border-gray-50">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2563EB] to-blue-400 flex items-center justify-center text-white font-semibold">
                      {testimonial.name[0]}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{testimonial.name}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {testimonial.city}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-br from-[#2563EB] to-blue-700">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Prêt à trouver votre logement ?
          </h2>
          <p className="text-blue-100 text-xl mb-10">
            Rejoignez des milliers d&apos;étudiants et jeunes professionnels qui font confiance à Sakani.
          </p>
          <Link href="/register">
            <Button className="bg-white text-[#2563EB] hover:bg-blue-50 h-14 px-10 text-lg rounded-2xl font-semibold gap-2 shadow-xl">
              Créer mon compte gratuitement
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
                <Home className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold text-lg">Sakani</span>
            </div>
            <p className="text-sm">© 2026 Sakani. Tous droits réservés.</p>
            <div className="flex gap-6 text-sm">
              <Link href="/login" className="hover:text-white transition-colors">Connexion</Link>
              <Link href="/register" className="hover:text-white transition-colors">Inscription</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}