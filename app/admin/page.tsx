"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  Check,
  X,
  QrCode,
  Users,
  Calendar,
  DollarSign,
  Plus,
  Trash2,
  Edit,
  BarChart3,
  Loader2,
  Bell,
} from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { QRCodeScanner } from "@/components/qr-scanner"
import { ReportsDialog } from "@/components/reports-dialog"
import { NotificationsPanel } from "@/components/notifications-panel"
import { supabase } from "@/lib/supabase"
import { createNotification, getNotificationMessages } from "@/lib/notifications"
import { toast } from "sonner"

interface BookingData {
  id: string
  booking_number: string
  customer_name: string
  customer_phone: string
  customer_email: string | null
  total_price: number
  payment_method: string
  status: string
  attended: boolean
  attendance_time: string | null
  notes: string | null
  created_at: string
  updated_at: string
  booking_seats: Array<{
    seats: {
      seat_number: string
      sections: {
        name: string
        price: number
      }
    }
  }>
}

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

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [password, setPassword] = useState("")
  const [bookings, setBookings] = useState<BookingData[]>([])
  const [sections, setSections] = useState<Section[]>([])
  const [seats, setSeats] = useState<Seat[]>([])
  const [showScanner, setShowScanner] = useState(false)
  const [showReports, setShowReports] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({
    totalBookings: 0,
    approvedBookings: 0,
    pendingBookings: 0,
    totalRevenue: 0,
    attendedCount: 0,
  })

  // Section Management
  const [newSection, setNewSection] = useState({ name: "", price: 0, color: "#f97316" })
  const [editingSection, setEditingSection] = useState<Section | null>(null)
  const [showSectionDialog, setShowSectionDialog] = useState(false)

  // Seat Management
  const [newSeat, setNewSeat] = useState({ seat_number: "", section_id: "" })
  const [showSeatDialog, setShowSeatDialog] = useState(false)

  // Helper function to get next seat number
  const getNextSeatNumber = (sectionName: string, existingSeats: Seat[]) => {
    const sectionPrefix = sectionName.split(" ")[1] || sectionName.charAt(0) // Get "A", "B", "C" etc.
    const sectionSeats = existingSeats
      .map((seat) => {
        const match = seat.seat_number.match(/(\d+)$/)
        return match ? Number.parseInt(match[1]) : 0
      })
      .filter((num) => num > 0)

    const maxNumber = sectionSeats.length > 0 ? Math.max(...sectionSeats) : 0
    return `${sectionPrefix}${maxNumber + 1}`
  }

  // Quick add seats function
  const handleQuickAddSeat = async (sectionId: string, count: number) => {
    try {
      setLoading(true)

      const section = sections.find((s) => s.id === sectionId)
      if (!section) return

      const sectionSeats = seats.filter((seat) => seat.section_id === sectionId)
      const sectionPrefix = section.name.split(" ")[1] || section.name.charAt(0)

      // Get existing seat numbers for this section
      const existingNumbers = sectionSeats
        .map((seat) => {
          const match = seat.seat_number.match(/(\d+)$/)
          return match ? Number.parseInt(match[1]) : 0
        })
        .filter((num) => num > 0)

      const maxNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0

      // Create new seats
      const newSeats = []
      for (let i = 1; i <= count; i++) {
        newSeats.push({
          seat_number: `${sectionPrefix}${maxNumber + i}`,
          section_id: sectionId,
          is_available: true,
        })
      }

      const { error } = await supabase.from("seats").insert(newSeats)

      if (error) throw error

      await fetchData()
      toast.success(`تم إضافة ${count} مقعد بنجاح إلى ${section.name}`)
    } catch (error) {
      console.error("خطأ في إضافة المقاعد:", error)
      toast.error("حدث خطأ في إضافة المقاعد")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isLoggedIn) {
      fetchData()
    }
  }, [isLoggedIn])

  const fetchData = async () => {
    try {
      setLoading(true)

      // جلب الحجوزات
      const { data: bookingsData, error: bookingsError } = await supabase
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
          )
        `)
        .order("created_at", { ascending: false })

      if (bookingsError) throw bookingsError

      // جلب الأقسام
      const { data: sectionsData, error: sectionsError } = await supabase.from("sections").select("*").order("name")

      if (sectionsError) throw sectionsError

      // جلب المقاعد
      const { data: seatsData, error: seatsError } = await supabase.from("seats").select("*").order("seat_number")

      if (seatsError) throw seatsError

      setBookings(bookingsData || [])
      setSections(sectionsData || [])
      setSeats(seatsData || [])

      // حساب الإحصائيات
      const totalBookings = bookingsData?.length || 0
      const approvedBookings = bookingsData?.filter((b) => b.status === "approved").length || 0
      const pendingBookings = bookingsData?.filter((b) => b.status === "pending").length || 0
      const totalRevenue =
        bookingsData?.filter((b) => b.status === "approved").reduce((sum, b) => sum + b.total_price, 0) || 0
      const attendedCount = bookingsData?.filter((b) => b.attended).length || 0

      setStats({
        totalBookings,
        approvedBookings,
        pendingBookings,
        totalRevenue,
        attendedCount,
      })
    } catch (error) {
      console.error("خطأ في جلب البيانات:", error)
      toast.error("خطأ في تحميل البيانات")
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = () => {
    if (password === "admin123") {
      setIsLoggedIn(true)
      toast.success("تم تسجيل الدخول بنجاح")
    } else {
      toast.error("كلمة المرور غير صحيحة")
    }
  }

  const updateBookingStatus = async (bookingId: string, newStatus: "approved" | "rejected") => {
    try {
      const { error } = await supabase.from("bookings").update({ status: newStatus }).eq("id", bookingId)

      if (error) throw error

      // إنشاء إشعار
      const booking = bookings.find((b) => b.id === bookingId)
      if (booking) {
        const notificationData = getNotificationMessages(
          newStatus === "approved" ? "booking_approved" : "booking_rejected",
          booking.customer_name,
          booking.booking_number,
        )

        await createNotification({
          bookingId,
          type: newStatus === "approved" ? "booking_approved" : "booking_rejected",
          title: notificationData.title,
          message: notificationData.message,
        })

        // تسجيل النشاط
        await supabase.from("activity_logs").insert({
          action: `booking_${newStatus}`,
          entity_type: "booking",
          entity_id: bookingId,
          details: {
            customer_name: booking.customer_name,
            booking_number: booking.booking_number,
          },
        })
      }

      await fetchData()
      toast.success(`تم ${newStatus === "approved" ? "قبول" : "رفض"} الحجز بنجاح`)
    } catch (error) {
      console.error("خطأ في تحديث الحجز:", error)
      toast.error("حدث خطأ في تحديث الحجز")
    }
  }

  const markAttendance = async (bookingId: string, attended: boolean) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({
          attended,
          attendance_time: attended ? new Date().toISOString() : null,
        })
        .eq("id", bookingId)

      if (error) throw error

      await fetchData()
      toast.success(`تم ${attended ? "تسجيل" : "إلغاء"} الحضور بنجاح`)
    } catch (error) {
      console.error("خطأ في تسجيل الحضور:", error)
      toast.error("حدث خطأ في تسجيل الحضور")
    }
  }

  const handleAddSection = async () => {
    if (!newSection.name || newSection.price <= 0) {
      toast.error("يرجى ملء جميع البيانات المطلوبة")
      return
    }

    try {
      const { error } = await supabase.from("sections").insert(newSection)

      if (error) throw error

      setNewSection({ name: "", price: 0, color: "#f97316" })
      setShowSectionDialog(false)
      await fetchData()
      toast.success("تم إضافة القسم بنجاح")
    } catch (error) {
      console.error("خطأ في إضافة القسم:", error)
      toast.error("حدث خطأ في إضافة القسم")
    }
  }

  const handleUpdateSection = async () => {
    if (!editingSection) return

    try {
      const { error } = await supabase
        .from("sections")
        .update({
          name: editingSection.name,
          price: editingSection.price,
          color: editingSection.color,
        })
        .eq("id", editingSection.id)

      if (error) throw error

      setEditingSection(null)
      setShowSectionDialog(false)
      await fetchData()
      toast.success("تم تحديث القسم بنجاح")
    } catch (error) {
      console.error("خطأ في تحديث القسم:", error)
      toast.error("حدث خطأ في تحديث القسم")
    }
  }

  const handleDeleteSection = async (sectionId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا القسم؟ سيتم حذف جميع المقاعد المرتبطة به.")) {
      return
    }

    try {
      const { error } = await supabase.from("sections").delete().eq("id", sectionId)

      if (error) throw error

      await fetchData()
      toast.success("تم حذف القسم بنجاح")
    } catch (error) {
      console.error("خطأ في حذف القسم:", error)
      toast.error("حدث خطأ في حذف القسم")
    }
  }

  const handleAddSeat = async () => {
    if (!newSeat.seat_number || !newSeat.section_id) {
      toast.error("يرجى ملء جميع البيانات المطلوبة")
      return
    }

    try {
      const { error } = await supabase.from("seats").insert(newSeat)

      if (error) throw error

      setNewSeat({ seat_number: "", section_id: "" })
      setShowSeatDialog(false)
      await fetchData()
      toast.success("تم إضافة المقعد بنجاح")
    } catch (error) {
      console.error("خطأ في إضافة المقعد:", error)
      toast.error("حدث خطأ في إضافة المقعد")
    }
  }

  const handleDeleteSeat = async (seatId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المقعد؟")) {
      return
    }

    try {
      const { error } = await supabase.from("seats").delete().eq("id", seatId)

      if (error) throw error

      await fetchData()
      toast.success("تم حذف المقعد بنجاح")
    } catch (error) {
      console.error("خطأ في حذف المقعد:", error)
      toast.error("حدث خطأ في حذف المقعد")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300"
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
      default:
        return ""
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "موافق"
      case "pending":
        return "قيد المراجعة"
      case "rejected":
        return "مرفوض"
      default:
        return ""
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-indigo-100 dark:from-purple-900 dark:via-blue-900 dark:to-indigo-900 flex items-center justify-center">
        <Card className="w-full max-w-md border-0 shadow-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              لوحة إدارة الحجز
            </CardTitle>
            <CardDescription className="text-lg">يتطلب الدخول إلى لوحة الإدارة بكلمة سر</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="password" className="text-lg font-medium">
                كلمة المرور
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                className="mt-2 h-12 text-lg"
                onKeyPress={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>
            <Button
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white text-lg py-6 rounded-xl"
            >
              تسجيل الدخول
            </Button>
            <div className="text-center">
              <Link href="/">
                <Button variant="outline" size="sm" className="bg-white/50 backdrop-blur-sm">
                  <ArrowLeft className="w-4 h-4 ml-2" />
                  العودة للرئيسية
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showScanner) {
    return (
      <QRCodeScanner
        onScan={async (data) => {
          try {
            const qrData = JSON.parse(data)
            const bookingId = qrData.bookingId

            // البحث عن الحجز وتسجيل الحضور
            const booking = bookings.find((b) => b.id === bookingId)
            if (booking) {
              await markAttendance(bookingId, !booking.attended)
              toast.success(`تم ${booking.attended ? "إلغاء" : "تسجيل"} الحضور للعميل: ${booking.customer_name}`)
            } else {
              toast.error("لم يتم العثور على الحجز")
            }
          } catch (error) {
            toast.error("رمز QR غير صالح")
          }
          setShowScanner(false)
        }}
        onClose={() => setShowScanner(false)}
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
              لوحة إدارة الحجز
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setShowNotifications(true)}
              variant="outline"
              className="bg-white/50 backdrop-blur-sm"
            >
              <Bell className="w-4 h-4 ml-2" />
              الإشعارات
            </Button>
            <Button onClick={() => setShowReports(true)} variant="outline" className="bg-white/50 backdrop-blur-sm">
              <BarChart3 className="w-4 h-4 ml-2" />
              التقارير
            </Button>
            <Button
              onClick={() => setShowScanner(true)}
              className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
            >
              <QrCode className="w-4 h-4 ml-2" />
              مسح QR Code
            </Button>
            <ThemeToggle />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            <span className="ml-2 text-lg">جاري تحميل البيانات...</span>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <div className="grid md:grid-cols-5 gap-6 mb-8">
              <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-400 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.totalBookings}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي الحجوزات</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-400 rounded-full flex items-center justify-center">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.approvedBookings}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">حجوزات موافق عليها</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-400 rounded-full flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.attendedCount}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">حضور فعلي</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-400 rounded-full flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.totalRevenue}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي الإيرادات (جنيه)</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-rose-400 rounded-full flex items-center justify-center">
                      <X className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.pendingBookings}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">حجوزات معلقة</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Management Buttons */}
            <div className="flex gap-4 mb-8">
              <Dialog open={showSectionDialog} onOpenChange={setShowSectionDialog}>
                <DialogTrigger asChild>
                  <Button
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    onClick={() => {
                      setEditingSection(null)
                      setNewSection({ name: "", price: 0, color: "#f97316" })
                    }}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة قسم جديد
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>{editingSection ? "تعديل القسم" : "إضافة قسم جديد"}</DialogTitle>
                    <DialogDescription>
                      {editingSection ? "قم بتعديل بيانات القسم" : "أدخل بيانات القسم الجديد"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="section-name">اسم القسم</Label>
                      <Input
                        id="section-name"
                        value={editingSection ? editingSection.name : newSection.name}
                        onChange={(e) => {
                          if (editingSection) {
                            setEditingSection({ ...editingSection, name: e.target.value })
                          } else {
                            setNewSection({ ...newSection, name: e.target.value })
                          }
                        }}
                        placeholder="مثال: القسم A - مميز"
                      />
                    </div>
                    <div>
                      <Label htmlFor="section-price">السعر (جنيه)</Label>
                      <Input
                        id="section-price"
                        type="number"
                        value={editingSection ? editingSection.price : newSection.price}
                        onChange={(e) => {
                          const price = Number.parseFloat(e.target.value) || 0
                          if (editingSection) {
                            setEditingSection({ ...editingSection, price })
                          } else {
                            setNewSection({ ...newSection, price })
                          }
                        }}
                        placeholder="50"
                      />
                    </div>
                    <div>
                      <Label htmlFor="section-color">لون القسم</Label>
                      <Input
                        id="section-color"
                        type="color"
                        value={editingSection ? editingSection.color : newSection.color}
                        onChange={(e) => {
                          if (editingSection) {
                            setEditingSection({ ...editingSection, color: e.target.value })
                          } else {
                            setNewSection({ ...newSection, color: e.target.value })
                          }
                        }}
                      />
                    </div>
                    <Button
                      onClick={editingSection ? handleUpdateSection : handleAddSection}
                      className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                    >
                      {editingSection ? "تحديث القسم" : "إضافة القسم"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={showSeatDialog} onOpenChange={setShowSeatDialog}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="bg-white/50 backdrop-blur-sm"
                    onClick={() => setNewSeat({ seat_number: "", section_id: "" })}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة مقعد جديد
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>إضافة مقعد جديد</DialogTitle>
                    <DialogDescription>أدخل بيانات المقعد الجديد</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="seat-number">رقم المقعد</Label>
                      <Input
                        id="seat-number"
                        value={newSeat.seat_number}
                        onChange={(e) => setNewSeat({ ...newSeat, seat_number: e.target.value })}
                        placeholder="مثال: A25"
                      />
                    </div>
                    <div>
                      <Label htmlFor="seat-section">القسم</Label>
                      <Select
                        value={newSeat.section_id}
                        onValueChange={(value) => setNewSeat({ ...newSeat, section_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر القسم" />
                        </SelectTrigger>
                        <SelectContent>
                          {sections.map((section) => (
                            <SelectItem key={section.id} value={section.id}>
                              {section.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      onClick={handleAddSeat}
                      className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                    >
                      إضافة المقعد
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Sections Management with Enhanced Seat Management */}
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm mb-8">
              <CardHeader>
                <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  إدارة الأقسام والمقاعد
                </CardTitle>
                <CardDescription>إدارة أقسام المقاعد وأسعارها مع إضافة المقاعد بسهولة</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sections.map((section) => {
                    const sectionSeats = seats.filter((seat) => seat.section_id === section.id)
                    const availableSeats = sectionSeats.filter((seat) => seat.is_available).length
                    const nextSeatNumber = getNextSeatNumber(section.name, sectionSeats)

                    return (
                      <Card
                        key={section.id}
                        className="border-2 hover:shadow-lg transition-all duration-300"
                        style={{ borderColor: section.color }}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg" style={{ color: section.color }}>
                                {section.name}
                              </CardTitle>
                              <p className="text-2xl font-bold">{section.price} جنيه</p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingSection(section)
                                  setShowSectionDialog(true)
                                }}
                                className="hover:bg-blue-50"
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteSection(section.id)}
                                className="hover:bg-red-600"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span>إجمالي المقاعد:</span>
                              <span className="font-bold">{sectionSeats.length}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>المقاعد المتاحة:</span>
                              <span className="font-bold text-green-600">{availableSeats}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>المقاعد المحجوزة:</span>
                              <span className="font-bold text-red-600">{sectionSeats.length - availableSeats}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>المقعد التالي:</span>
                              <span className="font-bold text-blue-600">{nextSeatNumber}</span>
                            </div>
                          </div>

                          {/* Progress Bar */}
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>معدل الإشغال</span>
                              <span>
                                {sectionSeats.length > 0
                                  ? Math.round(((sectionSeats.length - availableSeats) / sectionSeats.length) * 100)
                                  : 0}
                                %
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="h-2 rounded-full transition-all duration-300"
                                style={{
                                  width: `${sectionSeats.length > 0 ? ((sectionSeats.length - availableSeats) / sectionSeats.length) * 100 : 0}%`,
                                  backgroundColor: section.color,
                                }}
                              ></div>
                            </div>
                          </div>

                          {/* Quick Add Seats */}
                          <div className="border-t pt-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">إضافة مقاعد سريعة:</span>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleQuickAddSeat(section.id, 1)}
                                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                                disabled={loading}
                              >
                                <Plus className="w-3 h-3 ml-1" />
                                +1
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleQuickAddSeat(section.id, 5)}
                                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
                                disabled={loading}
                              >
                                <Plus className="w-3 h-3 ml-1" />
                                +5
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleQuickAddSeat(section.id, 10)}
                                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                                disabled={loading}
                              >
                                <Plus className="w-3 h-3 ml-1" />
                                +10
                              </Button>
                            </div>

                            {/* Seat List with Delete Option */}
                            {sectionSeats.length > 0 && (
                              <div className="space-y-2">
                                <div className="text-sm font-medium">المقاعد الحالية:</div>
                                <div className="max-h-32 overflow-y-auto">
                                  <div className="grid grid-cols-4 gap-1">
                                    {sectionSeats.slice(-12).map((seat) => (
                                      <div
                                        key={seat.id}
                                        className={`relative group flex items-center justify-center p-1 rounded text-xs font-medium transition-all duration-200 ${
                                          seat.is_available
                                            ? "bg-green-100 text-green-800 hover:bg-green-200"
                                            : "bg-red-100 text-red-800"
                                        }`}
                                      >
                                        {seat.seat_number}
                                        <Button
                                          size="sm"
                                          variant="destructive"
                                          className="absolute -top-1 -right-1 w-4 h-4 p-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                          onClick={() => handleDeleteSeat(seat.id)}
                                        >
                                          <X className="w-2 h-2" />
                                        </Button>
                                      </div>
                                    ))}
                                  </div>
                                  {sectionSeats.length > 12 && (
                                    <div className="text-xs text-gray-500 mt-1 text-center">
                                      وأكثر... (إجمالي {sectionSeats.length} مقعد)
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Bookings Table */}
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  إدارة الحجوزات
                </CardTitle>
                <CardDescription>مراجعة وإدارة جميع الحجوزات</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>رقم الحجز</TableHead>
                        <TableHead>الاسم</TableHead>
                        <TableHead>الهاتف</TableHead>
                        <TableHead>المقاعد</TableHead>
                        <TableHead>المبلغ</TableHead>
                        <TableHead>طريقة الدفع</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>الحضور</TableHead>
                        <TableHead>الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">{booking.booking_number}</TableCell>
                          <TableCell>{booking.customer_name}</TableCell>
                          <TableCell>{booking.customer_phone}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {booking.booking_seats.map((bs, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {bs.seats.seat_number}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>{booking.total_price} جنيه</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {booking.payment_method === "cash" ? "نقدي" : "فودافون كاش"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(booking.status)}>{getStatusText(booking.status)}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={booking.attended ? "default" : "secondary"}>
                              {booking.attended ? "حضر" : "لم يحضر"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {booking.status === "pending" && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => updateBookingStatus(booking.id, "approved")}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <Check className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => updateBookingStatus(booking.id, "rejected")}
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </>
                              )}
                              {booking.status === "approved" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => markAttendance(booking.id, !booking.attended)}
                                >
                                  {booking.attended ? "إلغاء الحضور" : "تسجيل حضور"}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Dialogs */}
        {showReports && <ReportsDialog isOpen={showReports} onClose={() => setShowReports(false)} />}

        {showNotifications && (
          <NotificationsPanel isOpen={showNotifications} onClose={() => setShowNotifications(false)} />
        )}
      </div>
    </div>
  )
}
