"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Download, Home, CheckCircle, Sparkles } from "lucide-react"
import Link from "next/link"
import { QRCodeSVG } from "qrcode.react"

interface BookingInvoiceProps {
  bookingData: any
  customerName: string
  customerPhone: string
  customerEmail: string
  paymentMethod: string
}

export function BookingInvoice({
  bookingData,
  customerName,
  customerPhone,
  customerEmail,
  paymentMethod,
}: BookingInvoiceProps) {
  const bookingDate = new Date(bookingData.created_at).toLocaleDateString("ar-EG")

  const qrData = JSON.stringify({
    bookingId: bookingData.id,
    bookingNumber: bookingData.booking_number,
    customerName,
    seats: bookingData.seats.map((s: any) => s.seat_number),
    totalPrice: bookingData.total_price,
    date: bookingDate,
  })

  const handleDownload = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-indigo-100 dark:from-purple-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
              تم إتمام الحجز بنجاح! 🎉
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400">تم إنشاء فاتورة الحجز الخاصة بك</p>
          </div>

          {/* Invoice */}
          <Card id="invoice" className="border-0 shadow-2xl bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm mb-8">
            <CardHeader className="text-center bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-t-lg">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-3xl text-white">فاتورة حجز حفلة النيروز</CardTitle>
                  <CardDescription className="text-white/80 text-lg">
                    رقم الحجز: {bookingData.booking_number}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-8 p-8">
              {/* Customer Info */}
              <div>
                <h3 className="font-bold text-2xl mb-4 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  بيانات العميل
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-xl border border-pink-200 dark:border-pink-800">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">الاسم الثلاثي</p>
                    <p className="font-bold text-lg">{customerName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">رقم الهاتف</p>
                    <p className="font-bold text-lg">{customerPhone}</p>
                  </div>
                  {customerEmail && (
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">البريد الإلكتروني</p>
                      <p className="font-bold text-lg">{customerEmail}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">تاريخ الحجز</p>
                    <p className="font-bold text-lg">{bookingDate}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">طريقة الدفع</p>
                    <p className="font-bold text-lg">{paymentMethod === "cash" ? "نقدي" : "فودافون كاش"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">حالة الحجز</p>
                    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
                      قيد المراجعة
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Booking Details */}
              <div>
                <h3 className="font-bold text-2xl mb-4 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  تفاصيل الحجز
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="text-lg font-medium">المقاعد المحجوزة:</span>
                    <div className="flex flex-wrap gap-2">
                      {bookingData.seats.map((seat: any) => (
                        <Badge key={seat.id} variant="secondary" className="text-sm">
                          {seat.seat_number} ({seat.price} جنيه)
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="text-lg font-medium">عدد المقاعد:</span>
                    <span className="font-bold text-lg">{bookingData.seats.length} مقعد</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Total */}
              <div className="flex justify-between items-center text-2xl font-bold p-6 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-xl border border-pink-200 dark:border-pink-800">
                <span>المبلغ الإجمالي:</span>
                <span className="text-3xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  {bookingData.total_price} جنيه
                </span>
              </div>

              <Separator />

              {/* QR Code */}
              <div className="text-center">
                <h3 className="font-bold text-2xl mb-4 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  رمز QR للدخول
                </h3>
                <div className="flex justify-center mb-6">
                  <div className="p-6 bg-white rounded-2xl shadow-xl border-4 border-pink-200">
                    <QRCodeSVG value={qrData} size={200} />
                  </div>
                </div>
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">احتفظ بهذا الرمز للدخول إلى الحفل</p>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <p className="text-blue-700 dark:text-blue-300 font-medium">
                    ⚠️ يرجى الاحتفاظ بهذه الفاتورة وإحضارها معك يوم الحفل
                  </p>
                </div>
              </div>

              {paymentMethod === "vodafone" && (
                <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <h4 className="font-bold text-xl text-blue-800 dark:text-blue-300 mb-3">
                    📱 تعليمات الدفع عبر فودافون كاش
                  </h4>
                  <div className="space-y-2 text-blue-700 dark:text-blue-300">
                    <p>
                      • قم بإرسال المبلغ: <strong>{bookingData.total_price} جنيه</strong>
                    </p>
                    <p>
                      • إلى رقم فودافون كاش: <strong>01234567890</strong>
                    </p>
                    <p>
                      • أرسل سكرين شوت الدفع مع رقم الحجز <strong>{bookingData.booking_number}</strong>
                    </p>
                    <p>
                      • إلى رقم الواتس: <strong>01234567890</strong>
                    </p>
                    <p className="font-bold">⏰ يجب إتمام الدفع خلال 24 ساعة لتأكيد الحجز</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={handleDownload}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-lg py-6 rounded-xl shadow-xl"
            >
              <Download className="w-5 h-5 ml-2" />
              طباعة الفاتورة
            </Button>
            <Link href="/status" className="flex-1">
              <Button
                variant="outline"
                className="w-full border-2 border-purple-300 text-purple-700 hover:bg-purple-50 bg-white/50 backdrop-blur-sm text-lg py-6 rounded-xl shadow-lg"
              >
                تتبع حالة الحجز
              </Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button
                variant="outline"
                className="w-full border-2 border-pink-300 text-pink-700 hover:bg-pink-50 bg-white/50 backdrop-blur-sm text-lg py-6 rounded-xl shadow-lg"
              >
                <Home className="w-5 h-5 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
