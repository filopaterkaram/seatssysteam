"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, MapPin, Users, Sparkles, Star, Heart } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { useEffect, useState } from "react"

export default function HomePage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-indigo-100 dark:from-purple-900 dark:via-blue-900 dark:to-indigo-900 relative overflow-hidden">
      {/* خلفية متحركة */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-pink-400 to-rose-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-gradient-to-br from-yellow-400 to-orange-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-400 rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                حفلة النيروز 2025
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">احتفال الربيع والتجديد</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          <Card className="mb-8 border-0 shadow-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-8">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 rounded-full flex items-center justify-center shadow-xl">
                    <Heart className="w-12 h-12 text-white animate-pulse" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                    <Star className="w-4 h-4 text-yellow-800" />
                  </div>
                </div>
              </div>
              <CardTitle className="text-5xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-6">
               2025 مرحبًا بك في حجز تذاكر حفلة النيروز
              </CardTitle>
              <CardDescription className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed max-w-4xl mx-auto">
مرحبا بكم في موقع حجز تذاكر حفلة النيروز لعام 2025 من كنيسة القديس العظيم الانبا انطونيوس بالمنيا              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid lg:grid-cols-2 gap-12">
                {/* Event Details */}
                <div className="space-y-8">
                  <h3 className="text-3xl font-semibold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-6">
                    تفاصيل الحفلة
                  </h3>

                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 rounded-2xl border border-pink-200 dark:border-pink-800 shadow-lg">
                      <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-400 rounded-full flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-lg text-gray-800 dark:text-gray-200">المكان</p>
                        <p className="text-gray-600 dark:text-gray-400 text-lg">
                          جمعية الشبان المسيحيين بالمنيا "نادي الواي"
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-2xl border border-purple-200 dark:border-purple-800 shadow-lg">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-400 rounded-full flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-lg text-gray-800 dark:text-gray-200">التاريخ</p>
                        <p className="text-gray-600 dark:text-gray-400 text-lg">15-16 سبتمبر 2025</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-2xl border border-indigo-200 dark:border-indigo-800 shadow-lg">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-400 rounded-full flex items-center justify-center">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-lg text-gray-800 dark:text-gray-200">الوقت</p>
                        <p className="text-gray-600 dark:text-gray-400 text-lg">7:00 مساءً - 12:00 مساءً</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-2xl border border-yellow-200 dark:border-yellow-800 shadow-lg">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-400 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-lg text-gray-800 dark:text-gray-200">السعة</p>
                        <p className="text-gray-600 dark:text-gray-400 text-lg">كل عام وانتم بخير </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Booking Section */}
                <div className="flex flex-col justify-center items-center space-y-8">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
                      <Sparkles className="w-16 h-16 text-white animate-spin" style={{ animationDuration: "3s" }} />
                    </div>
                    <h3 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
                      احجز مقعدك الآن
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg leading-relaxed">
                      لا تفوت الفرصة واحجز مقعدك في هذه المناسبة الرائعة
                      <br />
                      عدد محدود من المقاعد المتاحة!
                    </p>
                  </div>

                  <Link href="/booking" className="w-full">
                    <Button
                      size="lg"
                      className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white text-2xl py-8 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300"
                    >
                      <Sparkles className="w-6 h-6 ml-3" />
                      احجز مقعدك الآن
                    </Button>
                  </Link>

                  <div className="flex gap-4 w-full">
                    <Link href="/status" className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full border-2 border-pink-300 text-pink-700 hover:bg-pink-50 bg-white/50 backdrop-blur-sm py-4 rounded-xl shadow-lg"
                      >
                        تحقق من حالة الحجز
                      </Button>
                    </Link>
                    <Link href="/admin" className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full border-2 border-purple-300 text-purple-700 hover:bg-purple-50 bg-white/50 backdrop-blur-sm py-4 rounded-xl shadow-lg"
                      >
                        لوحة الإدارة
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-3xl">🎫</span>
                </div>
                <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                  حجز سهل
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-gray-600 dark:text-gray-400 text-lg">
                  نظام حجز بسيط وسريع لاختيار مقعدك المفضل مع واجهة سهلة الاستخدام
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-3xl">💳</span>
                </div>
                <CardTitle className="text-2xl bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  دفع مرن
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-gray-600 dark:text-gray-400 text-lg">
                  خيارات دفع متعددة: نقدي أو فودافون كاش مع إشعارات فورية
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-3xl">📱</span>
                </div>
                <CardTitle className="text-2xl bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                  QR Code
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-gray-600 dark:text-gray-400 text-lg">
                  تذكرة إلكترونية مع رمز QR للدخول السريع وتسجيل الحضور
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}
