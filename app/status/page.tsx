"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search, CheckCircle, Clock, XCircle, Loader2, Bell } from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

interface BookingStatus {
  id: string
  booking_number: string
  customer_name: string
  customer_phone: string
  customer_email: string | null
  total_price: number
  status: string
  attended: boolean
  attendance_time: string | null
  created_at: string
  booking_seats: Array<{
    seats: {
      seat_number: string
      sections: {
        name: string
        price: number
      }
    }
  }>
  notifications: Array<{
    id: string
    title: string
    message: string
    created_at: string
    is_read: boolean
  }>
}

export default function StatusPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResult, setSearchResult] = useState<BookingStatus | null>(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("يرجى إدخال اسم أو رقم هاتف للبحث")
      return
    }

    try {
      setLoading(true)

      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          booking_seats (
            seats (
              seat_number,
              sections (
                name,
                price
              )
            )
          ),
          notifications (
            id,
            title,
            message,
            created_at,
            is_read
          )
        `)
        .or(
          `customer_name.ilike.%${searchQuery}%,customer_phone.ilike.%${searchQuery}%,booking_number.ilike.%${searchQuery}%`,
        )
        .order("created_at", { ascending: false })
        .limit(1)

      if (error) throw error

      setSearchResult(data && data.length > 0 ? data[0] : null)
      setSearched(true)

      if (!data || data.length === 0) {
        toast.error("لم يتم العثور على حجز بهذه البيانات")
      }
    } catch (error) {
      console.error("خطأ في البحث:", error)
      toast.error("حدث خطأ في البحث")
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case "pending":
        return <Clock className="w-6 h-6 text-yellow-500" />
      case "rejected":
        return <XCircle className="w-6 h-6 text-red-500" />
      default:
        return null
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "موافقة - تم تأكيد الحجز"
      case "pending":
        return "تحت المراجعة - الحجز قيد المراجعة"
      case "rejected":
        return "مرفوض - لم يتم قبول الحجز"
      default:
        return ""
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800"
      case "pending":
        return "bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800"
      case "rejected":
        return "bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800"
      default:
        return ""
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-indigo-100 dark:from-purple-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm" className="bg-white/50 backdrop-blur-sm">
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              تحقق من حالة حجزك
            </h1>
          </div>
          <ThemeToggle />
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Search Form */}
          <Card className="mb-8 border-0 shadow-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                  <Search className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                    البحث عن الحجز
                  </CardTitle>
                  <CardDescription className="text-lg">
                    أدخل اسمك الثلاثي أو رقم هاتفك أو رقم الحجز للتحقق من حالة حجزك
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="search" className="text-lg font-medium">
                  الاسم الثلاثي أو رقم الهاتف أو رقم الحجز
                </Label>
                <Input
                  id="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="أدخل اسمك الثلاثي أو رقم هاتفك أو رقم الحجز"
                  className="mt-2 h-12 text-lg"
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button
                onClick={handleSearch}
                className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white text-xl py-6 rounded-xl shadow-xl"
                disabled={!searchQuery.trim() || loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin ml-2" />
                    جاري البحث...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 ml-2" />
                    البحث عن الحجز
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Search Results */}
          {searched && (
            <Card className="border-0 shadow-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  نتيجة البحث
                </CardTitle>
              </CardHeader>
              <CardContent>
                {searchResult ? (
                  <div className="space-y-8">
                    {/* Status Badge */}
                    <div className="flex items-center justify-center gap-4">
                      {getStatusIcon(searchResult.status)}
                      <Badge className={`text-lg px-6 py-3 font-bold ${getStatusColor(searchResult.status)}`}>
                        {getStatusText(searchResult.status)}
                      </Badge>
                    </div>

                    {/* Booking Details */}
                    <div className="grid gap-6 p-6 bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 rounded-2xl border border-gray-200 dark:border-gray-800">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">رقم الحجز</p>
                          <p className="font-bold text-xl text-pink-600">{searchResult.booking_number}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">تاريخ الحجز</p>
                          <p className="font-bold text-lg">
                            {new Date(searchResult.created_at).toLocaleDateString("ar-EG")}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">الاسم</p>
                        <p className="font-bold text-lg">{searchResult.customer_name}</p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">رقم الهاتف</p>
                          <p className="font-bold text-lg">{searchResult.customer_phone}</p>
                        </div>
                        {searchResult.customer_email && (
                          <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">البريد الإلكتروني</p>
                            <p className="font-bold text-lg">{searchResult.customer_email}</p>
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">المقاعد المحجوزة</p>
                        <div className="flex flex-wrap gap-3">
                          {searchResult.booking_seats.map((bs, index) => (
                            <Badge key={index} variant="secondary" className="text-sm px-3 py-2">
                              {bs.seats.seat_number} - {bs.seats.sections.name} ({bs.seats.sections.price} جنيه)
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">المبلغ الإجمالي</p>
                          <p className="font-bold text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                            {searchResult.total_price} جنيه
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">حالة الحضور</p>
                          <Badge variant={searchResult.attended ? "default" : "secondary"} className="text-sm">
                            {searchResult.attended
                              ? `حضر في ${new Date(searchResult.attendance_time!).toLocaleString("ar-EG")}`
                              : "لم يحضر بعد"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Status Messages */}
                    {searchResult.status === "approved" && (
                      <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-200 dark:border-green-800">
                        <div className="flex items-center gap-3 mb-3">
                          <CheckCircle className="w-8 h-8 text-green-500" />
                          <p className="text-green-700 dark:text-green-300 font-bold text-xl">
                            🎉 تهانينا! تم تأكيد حجزك بنجاح
                          </p>
                        </div>
                        <p className="text-green-600 dark:text-green-400 text-lg">
                          يرجى الاحتفاظ برقم الحجز والحضور في الموعد المحدد. ستحتاج إلى إظهار هذا الرقم أو QR Code عند
                          الدخول.
                        </p>
                      </div>
                    )}

                    {searchResult.status === "pending" && (
                      <div className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-2xl border border-yellow-200 dark:border-yellow-800">
                        <div className="flex items-center gap-3 mb-3">
                          <Clock className="w-8 h-8 text-yellow-500" />
                          <p className="text-yellow-700 dark:text-yellow-300 font-bold text-xl">⏳ حجزك قيد المراجعة</p>
                        </div>
                        <p className="text-yellow-600 dark:text-yellow-400 text-lg">
                          سيتم إشعارك بحالة الحجز قريباً. يرجى التحقق من حالة الحجز بانتظام أو انتظار الإشعار.
                        </p>
                      </div>
                    )}

                    {searchResult.status === "rejected" && (
                      <div className="p-6 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-2xl border border-red-200 dark:border-red-800">
                        <div className="flex items-center gap-3 mb-3">
                          <XCircle className="w-8 h-8 text-red-500" />
                          <p className="text-red-700 dark:text-red-300 font-bold text-xl">❌ عذراً، لم يتم قبول حجزك</p>
                        </div>
                        <p className="text-red-600 dark:text-red-400 text-lg">
                          يرجى التواصل معنا على رقم الواتس: 01234567890 لمزيد من التفاصيل أو لإعادة المحاولة.
                        </p>
                      </div>
                    )}

                    {/* Notifications */}
                    {searchResult.notifications && searchResult.notifications.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <Bell className="w-6 h-6 text-pink-600" />
                          <h3 className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                            الإشعارات المتعلقة بحجزك
                          </h3>
                        </div>
                        <div className="space-y-3">
                          {searchResult.notifications.slice(0, 3).map((notification) => (
                            <div
                              key={notification.id}
                              className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800"
                            >
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-blue-800 dark:text-blue-300">{notification.title}</h4>
                                <span className="text-xs text-blue-600 dark:text-blue-400">
                                  {new Date(notification.created_at).toLocaleDateString("ar-EG")}
                                </span>
                              </div>
                              <p className="text-blue-700 dark:text-blue-300">{notification.message}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Search className="w-10 h-10 text-gray-400" />
                    </div>
                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-2">لم يتم العثور على حجز بهذه البيانات</p>
                    <p className="text-lg text-gray-500 dark:text-gray-500">
                      تأكد من صحة الاسم أو رقم الهاتف أو رقم الحجز المدخل
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
