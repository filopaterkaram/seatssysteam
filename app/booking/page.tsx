"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Check, X, Loader2 } from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { BookingInvoice } from "@/components/booking-invoice"
import { supabase } from "@/lib/supabase"
import { createNotification, getNotificationMessages } from "@/lib/notifications"
import { toast } from "sonner"

interface Section {
  id: string
  name: string
  price: number
  color: string
}

interface Seat {
  id: string
  seat_number: string
  section_id: string
  is_available: boolean
}

interface SeatWithSection extends Seat {
  section: Section
}

export default function BookingPage() {
  const [sections, setSections] = useState<Section[]>([])
  const [seats, setSeats] = useState<SeatWithSection[]>([])
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [showInvoice, setShowInvoice] = useState(false)
  const [loading, setLoading] = useState(true)
  const [bookingData, setBookingData] = useState<any>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)

      // جلب الأقسام
      const { data: sectionsData, error: sectionsError } = await supabase.from("sections").select("*").order("name")

      if (sectionsError) throw sectionsError

      // جلب المقاعد مع بيانات الأقسام
      const { data: seatsData, error: seatsError } = await supabase
        .from("seats")
        .select(`
          *,
          sections (*)
        `)
        .order("seat_number")

      if (seatsError) throw seatsError

      setSections(sectionsData || [])
      setSeats(
        seatsData?.map((seat) => ({
          ...seat,
          section: seat.sections,
        })) || [],
      )
    } catch (error) {
      console.error("خطأ في جلب البيانات:", error)
      toast.error("خطأ في تحميل البيانات")
    } finally {
      setLoading(false)
    }
  }

  const toggleSeat = (seatId: string) => {
    const seat = seats.find((s) => s.id === seatId)
    if (!seat?.is_available) return

    setSelectedSeats((prev) => (prev.includes(seatId) ? prev.filter((id) => id !== seatId) : [...prev, seatId]))
  }

  const getTotalPrice = () => {
    return selectedSeats.reduce((total, seatId) => {
      const seat = seats.find((s) => s.id === seatId)
      return total + (seat?.section.price || 0)
    }, 0)
  }

  const handleBooking = async () => {
    if (selectedSeats.length === 0 || !customerName || !customerPhone || !paymentMethod) {
      toast.error("يرجى ملء جميع البيانات المطلوبة")
      return
    }

    try {
      setLoading(true)

      // إنشاء رقم حجز فريد
      const bookingNumber = `NWZ${Date.now().toString().slice(-8)}`

      // إنشاء الحجز
      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .insert({
          booking_number: bookingNumber,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail || null,
          total_price: getTotalPrice(),
          payment_method: paymentMethod,
          status: "pending",
        })
        .select()
        .single()

      if (bookingError) throw bookingError

      // إضافة المقاعد المحجوزة
      const bookingSeats = selectedSeats.map((seatId) => {
        const seat = seats.find((s) => s.id === seatId)
        return {
          booking_id: booking.id,
          seat_id: seatId,
          price: seat?.section.price || 0,
        }
      })

      const { error: seatsError } = await supabase.from("booking_seats").insert(bookingSeats)

      if (seatsError) throw seatsError

      // تحديث حالة المقاعد
      const { error: updateError } = await supabase
        .from("seats")
        .update({ is_available: false })
        .in("id", selectedSeats)

      if (updateError) throw updateError

      // إنشاء إشعار
      const notificationData = getNotificationMessages("booking_created", customerName, bookingNumber)
      await createNotification({
        bookingId: booking.id,
        type: "booking_created",
        title: notificationData.title,
        message: notificationData.message,
      })

      // تسجيل النشاط
      await supabase.from("activity_logs").insert({
        action: "booking_created",
        entity_type: "booking",
        entity_id: booking.id,
        details: {
          customer_name: customerName,
          seats_count: selectedSeats.length,
          total_price: getTotalPrice(),
        },
      })

      setBookingData({
        ...booking,
        seats: selectedSeats.map((seatId) => {
          const seat = seats.find((s) => s.id === seatId)
          return {
            id: seatId,
            seat_number: seat?.seat_number,
            price: seat?.section.price,
          }
        }),
      })

      setShowInvoice(true)
      toast.success("تم إنشاء الحجز بنجاح!")
    } catch (error) {
      console.error("خطأ في إنشاء الحجز:", error)
      toast.error("حدث خطأ في إنشاء الحجز")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-indigo-100 dark:from-purple-900 dark:via-blue-900 dark:to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="text-lg text-gray-600 dark:text-gray-300">جاري تحميل البيانات...</p>
        </div>
      </div>
    )
  }

  if (showInvoice && bookingData) {
    return (
      <BookingInvoice
        bookingData={bookingData}
        customerName={customerName}
        customerPhone={customerPhone}
        customerEmail={customerEmail}
        paymentMethod={paymentMethod}
      />
    )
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
              اختر مكانك واحتفظ بتذكرتك!
            </h1>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Seat Selection */}
          <div className="lg:col-span-2 space-y-6">
            {sections.map((section) => {
              const sectionSeats = seats.filter((seat) => seat.section_id === section.id)
              const availableSeats = sectionSeats.filter((seat) => seat.is_available).length

              return (
                <Card key={section.id} className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        {section.name} ({section.price} جنيه)
                      </CardTitle>
                      <Badge
                        variant="secondary"
                        className="text-lg px-4 py-2"
                        style={{ backgroundColor: `${section.color}20`, color: section.color }}
                      >
                        متاح: {availableSeats} مقعد
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-10 gap-3">
                      {sectionSeats.map((seat) => (
                        <Button
                          key={seat.id}
                          variant={selectedSeats.includes(seat.id) ? "default" : "outline"}
                          size="sm"
                          className={`h-12 text-sm font-medium transition-all duration-200 ${
                            !seat.is_available
                              ? "bg-red-100 text-red-500 cursor-not-allowed border-red-200"
                              : selectedSeats.includes(seat.id)
                                ? `bg-gradient-to-br from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white shadow-lg transform scale-105`
                                : "hover:bg-gradient-to-br hover:from-pink-50 hover:to-purple-50 border-2 hover:border-pink-300"
                          }`}
                          onClick={() => toggleSeat(seat.id)}
                          disabled={!seat.is_available}
                        >
                          {seat.is_available ? (
                            selectedSeats.includes(seat.id) ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              seat.seat_number
                            )
                          ) : (
                            <X className="w-4 h-4" />
                          )}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            {/* Legend */}
            <div className="flex justify-center gap-8 text-sm bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm rounded-xl p-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-gradient-to-br from-pink-500 to-purple-500 rounded shadow-sm"></div>
                <span className="font-medium">محجوز</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 border-2 border-gray-300 rounded bg-white"></div>
                <span className="font-medium">متاح</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-red-100 border border-red-200 rounded"></div>
                <span className="font-medium">غير متاح</span>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="space-y-6">
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  بيانات الحجز
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="name" className="text-lg font-medium">
                    الاسم الثلاثي *
                  </Label>
                  <Input
                    id="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="أدخل اسمك الثلاثي"
                    className="mt-2 h-12 text-lg"
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="text-lg font-medium">
                    رقم الهاتف *
                  </Label>
                  <Input
                    id="phone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="أدخل رقم هاتفك"
                    className="mt-2 h-12 text-lg"
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="text-lg font-medium">
                    البريد الإلكتروني (اختياري)
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="أدخل بريدك الإلكتروني"
                    className="mt-2 h-12 text-lg"
                  />
                </div>

                <div>
                  <Label className="text-lg font-medium">المقاعد المختارة</Label>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {selectedSeats.length === 0 ? (
                      <p className="text-gray-500 text-lg">لم يتم اختيار مقاعد</p>
                    ) : (
                      selectedSeats.map((seatId) => {
                        const seat = seats.find((s) => s.id === seatId)
                        return (
                          <Badge key={seatId} variant="secondary" className="text-sm px-3 py-1">
                            {seat?.seat_number} ({seat?.section.price} جنيه)
                          </Badge>
                        )
                      })
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-lg font-medium">طريقة الدفع *</Label>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="mt-3">
                    <div className="flex items-center space-x-3 space-x-reverse p-3 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800">
                      <RadioGroupItem value="cash" id="cash" />
                      <Label htmlFor="cash" className="text-lg cursor-pointer">
                        💰 الدفع نقدًا
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 space-x-reverse p-3 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800">
                      <RadioGroupItem value="vodafone" id="vodafone" />
                      <Label htmlFor="vodafone" className="text-lg cursor-pointer">
                        📱 الدفع عبر فودافون كاش
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {paymentMethod === "vodafone" && (
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                    <p className="text-blue-700 dark:text-blue-300 font-medium">
                      <strong>ملحوظة:</strong> يرجى إرسال الفاتورة وسكرين شوت الدفع عبر فودافون كاش إلى رقم الواتس الخاص
                      بنا لتأكيد الحجز.
                    </p>
                  </div>
                )}

                <div className="pt-6 border-t">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-xl font-medium">المبلغ الإجمالي:</span>
                    <span className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                      {getTotalPrice()} جنيه
                    </span>
                  </div>

                  <Button
                    onClick={handleBooking}
                    className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white text-xl py-6 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-300"
                    disabled={
                      selectedSeats.length === 0 || !customerName || !customerPhone || !paymentMethod || loading
                    }
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin ml-2" />
                        جاري إتمام الحجز...
                      </>
                    ) : (
                      "إتمام الحجز"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
